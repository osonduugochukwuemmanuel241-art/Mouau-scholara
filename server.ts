import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import nodemailer from 'nodemailer';
import { getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth as getAdminAuth } from 'firebase-admin/auth';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_MS = 60_000;

interface FirebaseClientConfig {
  projectId: string;
  apiKey?: string;
  firestoreDatabaseId?: string;
}

function loadFirebaseConfig(): {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
} {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  const raw = fs.readFileSync(cfgPath, 'utf-8');
  const parsed = JSON.parse(raw) as FirebaseClientConfig;
  return {
    projectId: parsed.projectId,
    apiKey: (parsed.apiKey || '').trim(),
    firestoreDatabaseId: parsed.firestoreDatabaseId || '(default)',
  };
}

const {
  projectId: FIREBASE_PROJECT_ID,
  apiKey: FIREBASE_WEB_API_KEY,
  firestoreDatabaseId: FIRESTORE_DATABASE_ID,
} = loadFirebaseConfig();

const adminApp = getApps().length
  ? getApp()
  : initializeApp({ projectId: FIREBASE_PROJECT_ID });
const adminAuth = getAdminAuth(adminApp);

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 45 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_HMAC_SECRET = process.env.OTP_HMAC_SECRET || crypto.randomBytes(32);

const ATTENDANCE_RATE_LIMIT_MAX = 180;
const ATTENDANCE_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const PRIMARY_ATTENDANCE_ADMIN_EMAIL = 'osonduugochukwuemmanuel241@gmail.com';
const ENV_ATTENDANCE_ADMIN_EMAILS = new Set(
  (process.env.ATTENDANCE_ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);
const ADMIN_CHECK_CACHE_TTL_MS = 45 * 1000;
const ATTENDANCE_IP_HMAC_SECRET =
  process.env.ATTENDANCE_IP_HMAC_SECRET ||
  process.env.OTP_HMAC_SECRET ||
  `${FIREBASE_PROJECT_ID}:mouau-attendance-ip-v1`;

// Maps normalized lowercase admin email -> cache expiration timestamp
const verifiedAttendanceAdminCache = new Map<string, number>();
// Maps verified Course Rep UID -> cache expiration timestamp
const verifiedCourseRepCache = new Map<string, number>();

interface LiveAttendanceRecord {
  id: string;
  sessionId: string;
  attendeeName: string;
  matricNumber: string;
  department: string;
  level: string;
  email: string;
  checkedInAtMs: number;
}

interface LiveAttendanceSession {
  sessionId: string;
  ownerUid: string | null;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturerName: string;
  rotationSeconds: number;
  isOpen: boolean;
  qrToken: string;
  qrVersion: number;
  createdAtMs: number;
  updatedAtMs: number;
  records: LiveAttendanceRecord[];
  seenMatrics: Set<string>;
  seenIpHashes: Set<string>;
}

const ATTENDANCE_SESSIONS_STORE_PATH = '/tmp/mouau-attendance-sessions.json';
const liveAttendanceSessions = new Map<string, LiveAttendanceSession>();

interface PersistedLiveAttendanceSession {
  sessionId: string;
  ownerUid: string | null;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturerName: string;
  rotationSeconds: number;
  isOpen: boolean;
  qrToken?: string;
  qrVersion?: number;
  createdAtMs: number;
  updatedAtMs: number;
  records: LiveAttendanceRecord[];
  seenMatrics: string[];
  seenIpHashes?: string[];
}

function persistLiveAttendanceSessions(): void {
  try {
    const serialized: PersistedLiveAttendanceSession[] = [];
    for (const session of liveAttendanceSessions.values()) {
      serialized.push({
        sessionId: session.sessionId,
        ownerUid: session.ownerUid,
        courseCode: session.courseCode,
        courseTitle: session.courseTitle,
        venue: session.venue,
        lecturerName: session.lecturerName,
        rotationSeconds: session.rotationSeconds,
        isOpen: session.isOpen,
        qrToken: session.qrToken,
        qrVersion: session.qrVersion,
        createdAtMs: session.createdAtMs,
        updatedAtMs: session.updatedAtMs,
        records: session.records,
        seenMatrics: Array.from(session.seenMatrics),
        seenIpHashes: Array.from(session.seenIpHashes),
      });
    }
    const tmpPath = `${ATTENDANCE_SESSIONS_STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(serialized), 'utf-8');
    fs.renameSync(tmpPath, ATTENDANCE_SESSIONS_STORE_PATH);
  } catch (err) {
    console.warn('Unable to persist live attendance sessions:', err);
  }
}

function loadLiveAttendanceSessions(): void {
  try {
    if (!fs.existsSync(ATTENDANCE_SESSIONS_STORE_PATH)) return;
    const raw = fs.readFileSync(ATTENDANCE_SESSIONS_STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return;
    const now = Date.now();
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const entry = item as Partial<PersistedLiveAttendanceSession>;
      if (typeof entry.sessionId !== 'string' || !entry.sessionId) continue;
      const updatedAtMs =
        typeof entry.updatedAtMs === 'number' && Number.isFinite(entry.updatedAtMs)
          ? entry.updatedAtMs
          : now;
      if (now - updatedAtMs > ATTENDANCE_SESSION_TTL_MS) continue;
      const records = Array.isArray(entry.records) ? entry.records : [];
      const seen = new Set<string>(
        Array.isArray(entry.seenMatrics)
          ? entry.seenMatrics.filter((m): m is string => typeof m === 'string' && Boolean(m))
          : []
      );
      for (const rec of records) {
        if (rec && typeof rec.matricNumber === 'string' && rec.matricNumber.trim()) {
          seen.add(normalizeMatricKey(rec.matricNumber));
        }
      }
      const seenIpHashes = new Set<string>(
        Array.isArray(entry.seenIpHashes)
          ? entry.seenIpHashes.filter((h): h is string => typeof h === 'string' && Boolean(h))
          : []
      );
      liveAttendanceSessions.set(entry.sessionId, {
        sessionId: entry.sessionId,
        ownerUid: typeof entry.ownerUid === 'string' ? entry.ownerUid : null,
        courseCode: typeof entry.courseCode === 'string' ? entry.courseCode : 'CLASS',
        courseTitle:
          typeof entry.courseTitle === 'string' ? entry.courseTitle : 'Class Attendance',
        venue: typeof entry.venue === 'string' ? entry.venue : 'Lecture Hall',
        lecturerName:
          typeof entry.lecturerName === 'string' ? entry.lecturerName : 'Course Lecturer',
        rotationSeconds:
          typeof entry.rotationSeconds === 'number' && Number.isFinite(entry.rotationSeconds)
            ? entry.rotationSeconds
            : 0,
        isOpen: typeof entry.isOpen === 'boolean' ? entry.isOpen : true,
        qrToken:
          typeof entry.qrToken === 'string' && /^[A-Za-z0-9_-]{6,32}$/.test(entry.qrToken)
            ? entry.qrToken
            : generateAttendanceQrToken(),
        qrVersion:
          typeof entry.qrVersion === 'number' && Number.isFinite(entry.qrVersion) && entry.qrVersion >= 1
            ? Math.floor(entry.qrVersion)
            : 1,
        createdAtMs:
          typeof entry.createdAtMs === 'number' && Number.isFinite(entry.createdAtMs)
            ? entry.createdAtMs
            : updatedAtMs,
        updatedAtMs,
        records,
        seenMatrics: seen,
        seenIpHashes,
      });
    }
  } catch (err) {
    console.warn('Unable to load persisted live attendance sessions:', err);
  }
}

loadLiveAttendanceSessions();

function normalizeMatricKey(matric: string): string {
  return matric.trim().toUpperCase().replace(/\s+/g, '');
}

function buildAttendanceRecordId(matricKey: string): string {
  const safe = matricKey.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 80);
  return `att_${safe || Date.now().toString(36)}`;
}

function getClientIp(req: Request): string {
  const raw = req.ip || req.socket.remoteAddress || 'unknown';
  return raw.trim().replace(/^::ffff:/i, '').toLowerCase() || 'unknown';
}

function generateAttendanceQrToken(): string {
  return crypto.randomBytes(6).toString('base64url');
}

function timingSafeTokenEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function hashAttendanceIp(sessionId: string, clientIp: string): string {
  return crypto
    .createHmac('sha256', ATTENDANCE_IP_HMAC_SECRET)
    .update(`${sessionId}:${clientIp}`)
    .digest('hex');
}

interface ServerRegisteredCourseRep {
  repKey: string;
  matricNumber: string;
  fullName: string;
  normalizedName: string;
  email: string;
  isActive: boolean;
  createdByEmail: string;
  updatedAtMs: number;
}

interface PersistedCourseRepGateState {
  accessSecret: string;
  periodSeconds: number;
  grantHours: number;
  secretVersion: number;
  reps: ServerRegisteredCourseRep[];
  adminEmails?: string[];
}

const COURSE_REP_GATE_STORE_PATH = '/tmp/mouau-course-rep-gate.json';
const COURSE_REP_EMAIL_COOLDOWN_MS = 45 * 1000;
const courseRepEmailCooldowns = new Map<string, number>();
const courseRepResetCooldowns = new Map<string, number>();

const courseRepGateState: {
  accessSecret: string;
  periodSeconds: number;
  grantHours: number;
  secretVersion: number;
  reps: Map<string, ServerRegisteredCourseRep>;
  adminEmails: Set<string>;
} = {
  accessSecret: '',
  periodSeconds: 300,
  grantHours: 24,
  secretVersion: 1,
  reps: new Map<string, ServerRegisteredCourseRep>(),
  adminEmails: new Set<string>(),
};

function isCourseRepEmailRegisteredOnBackend(emailLower: string): boolean {
  const clean = emailLower.trim().toLowerCase();
  if (!clean) return false;
  if (clean === PRIMARY_ATTENDANCE_ADMIN_EMAIL || ENV_ATTENDANCE_ADMIN_EMAILS.has(clean)) {
    return true;
  }
  if (courseRepGateState.adminEmails.has(clean)) {
    return true;
  }
  for (const rep of courseRepGateState.reps.values()) {
    if (rep.isActive && rep.email && rep.email === clean) {
      return true;
    }
  }
  return false;
}

function computeRepKeyServer(matricNumber: string): string {
  return crypto
    .createHash('sha256')
    .update(matricNumber.trim().toUpperCase())
    .digest('hex')
    .slice(0, 24);
}

function computeCourseRepCodeForMemberServer(
  accessSecret: string,
  repKey: string,
  normalizedName: string,
  periodSeconds: number,
  nowMs = Date.now()
): { rawCode: string; formattedCode: string; remainingSeconds: number } {
  const safePeriod = Math.max(60, Math.min(86400, Math.floor(periodSeconds || 300)));
  const periodMs = safePeriod * 1000;
  const bucket = Math.floor(nowMs / periodMs);
  const digest = crypto
    .createHash('sha256')
    .update(`${accessSecret}:${repKey}:${normalizedName}:${bucket}`)
    .digest('hex');
  const rawCode = digest.slice(0, 8).toLowerCase();
  const upper = rawCode.toUpperCase();
  const formattedCode = `${upper.slice(0, 4)}-${upper.slice(4)}`;
  const remainingSeconds = Math.max(0, Math.ceil(((bucket + 1) * periodMs - nowMs) / 1000));
  return { rawCode, formattedCode, remainingSeconds };
}

function maskEmailAddress(email: string): string {
  const clean = email.trim().toLowerCase();
  const atIdx = clean.indexOf('@');
  if (atIdx <= 1) return '***';
  const local = clean.slice(0, atIdx);
  const domain = clean.slice(atIdx);
  const prefix = local.slice(0, Math.min(2, local.length));
  return `${prefix}***${domain}`;
}

function persistCourseRepGateState(): void {
  try {
    const payload: PersistedCourseRepGateState = {
      accessSecret: courseRepGateState.accessSecret,
      periodSeconds: courseRepGateState.periodSeconds,
      grantHours: courseRepGateState.grantHours,
      secretVersion: courseRepGateState.secretVersion,
      reps: Array.from(courseRepGateState.reps.values()),
      adminEmails: Array.from(courseRepGateState.adminEmails),
    };
    const tmpPath = `${COURSE_REP_GATE_STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(payload), { encoding: 'utf-8', mode: 0o600 });
    fs.renameSync(tmpPath, COURSE_REP_GATE_STORE_PATH);
  } catch (err) {
    console.warn('Unable to persist Course Rep gate state:', err);
  }
}

function loadCourseRepGateState(): void {
  try {
    if (!fs.existsSync(COURSE_REP_GATE_STORE_PATH)) return;
    const raw = fs.readFileSync(COURSE_REP_GATE_STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<PersistedCourseRepGateState>;
    if (
      typeof parsed.accessSecret === 'string' &&
      /^[a-f0-9]{32,128}$/.test(parsed.accessSecret)
    ) {
      courseRepGateState.accessSecret = parsed.accessSecret;
    }
    if (typeof parsed.periodSeconds === 'number' && Number.isFinite(parsed.periodSeconds)) {
      courseRepGateState.periodSeconds = Math.max(60, Math.min(86400, Math.floor(parsed.periodSeconds)));
    }
    if (typeof parsed.grantHours === 'number' && Number.isFinite(parsed.grantHours)) {
      courseRepGateState.grantHours = Math.max(1, Math.min(720, Math.floor(parsed.grantHours)));
    }
    if (typeof parsed.secretVersion === 'number' && Number.isFinite(parsed.secretVersion)) {
      courseRepGateState.secretVersion = Math.max(1, Math.floor(parsed.secretVersion));
    }
    if (Array.isArray(parsed.reps)) {
      for (const item of parsed.reps) {
        if (
          item &&
          typeof item.repKey === 'string' &&
          /^[a-f0-9]{24}$/.test(item.repKey) &&
          typeof item.matricNumber === 'string' &&
          typeof item.fullName === 'string'
        ) {
          courseRepGateState.reps.set(item.repKey, {
            repKey: item.repKey,
            matricNumber: item.matricNumber.trim().toUpperCase().slice(0, 40),
            fullName: item.fullName.trim().replace(/\s+/g, ' ').slice(0, 120),
            normalizedName:
              typeof item.normalizedName === 'string' && item.normalizedName.trim()
                ? item.normalizedName.trim().toLowerCase()
                : item.fullName.trim().replace(/\s+/g, ' ').toLowerCase(),
            email: typeof item.email === 'string' ? item.email.trim().toLowerCase().slice(0, 254) : '',
            isActive: item.isActive !== false,
            createdByEmail:
              typeof item.createdByEmail === 'string' ? item.createdByEmail.trim().toLowerCase() : '',
            updatedAtMs:
              typeof item.updatedAtMs === 'number' && Number.isFinite(item.updatedAtMs)
                ? item.updatedAtMs
                : Date.now(),
          });
        }
      }
    }
    if (Array.isArray(parsed.adminEmails)) {
      const nextAdmins = new Set<string>();
      for (const rawEmail of parsed.adminEmails.slice(0, 1000)) {
        if (typeof rawEmail !== 'string') continue;
        const clean = rawEmail.trim().toLowerCase().slice(0, 254);
        if (/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(clean)) {
          nextAdmins.add(clean);
        }
      }
      courseRepGateState.adminEmails = nextAdmins;
    }
  } catch (err) {
    console.warn('Unable to load persisted Course Rep gate state:', err);
  }
}

loadCourseRepGateState();

interface FirestoreRestDocument {
  fields?: Record<
    string,
    {
      stringValue?: string;
      booleanValue?: boolean;
      integerValue?: string | number;
      timestampValue?: string;
    }
  >;
}

function parseFirestoreRegisteredCourseRepDoc(
  doc: FirestoreRestDocument | null | undefined
): ServerRegisteredCourseRep | null {
  const fields = doc?.fields;
  if (!fields) return null;
  const repKey = (fields.repKey?.stringValue || '').trim().toLowerCase();
  const matricNumber = (fields.matricNumber?.stringValue || '').trim().toUpperCase();
  const fullName = (fields.fullName?.stringValue || '').trim().replace(/\s+/g, ' ');
  const normalizedName = (fields.normalizedName?.stringValue || fullName)
    .trim()
    .toLowerCase();
  const email = (fields.email?.stringValue || '').trim().toLowerCase();
  const createdByEmail = (fields.createdByEmail?.stringValue || '').trim().toLowerCase();
  const isActive = fields.isActive?.booleanValue !== false;

  if (!/^[a-f0-9]{24}$/.test(repKey) || matricNumber.length < 5 || fullName.length < 2) {
    return null;
  }

  return {
    repKey,
    matricNumber,
    fullName,
    normalizedName,
    email: /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(email) ? email : '',
    isActive,
    createdByEmail,
    updatedAtMs: Date.now(),
  };
}

async function fetchRegisteredCourseRepByKeyInFirestore(
  repKey: string,
  idToken: string
): Promise<{ found: boolean; rep: ServerRegisteredCourseRep | null; networkError?: boolean }> {
  if (!/^[a-f0-9]{24}$/.test(repKey) || !idToken) {
    return { found: false, rep: null };
  }
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_PROJECT_ID
  )}/databases/${encodeURIComponent(
    FIRESTORE_DATABASE_ID
  )}/documents/registeredCourseReps/${encodeURIComponent(repKey)}`;

  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'error',
      headers: {
        Authorization: `Bearer ${idToken}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (res.status === 404) {
      courseRepGateState.reps.delete(repKey);
      return { found: false, rep: null };
    }
    if (!res.ok) {
      return { found: false, rep: null, networkError: res.status >= 500 };
    }
    const doc = (await res.json().catch(() => null)) as FirestoreRestDocument | null;
    const parsed = parseFirestoreRegisteredCourseRepDoc(doc);
    if (!parsed) {
      return { found: false, rep: null };
    }
    courseRepGateState.reps.set(parsed.repKey, parsed);
    persistCourseRepGateState();
    return { found: true, rep: parsed };
  } catch {
    return { found: false, rep: null, networkError: true };
  }
}

async function findRegisteredCourseRepByEmailInFirestore(
  callerEmail: string,
  idToken: string
): Promise<{ rep: ServerRegisteredCourseRep | null; error?: boolean }> {
  const cleanEmail = callerEmail.trim().toLowerCase();
  if (!cleanEmail || !idToken) return { rep: null, error: true };

  const queryUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_PROJECT_ID
  )}/databases/${encodeURIComponent(FIRESTORE_DATABASE_ID)}/documents:runQuery`;

  try {
    const res = await fetch(queryUrl, {
      method: 'POST',
      redirect: 'error',
      headers: {
        Authorization: `Bearer ${idToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'registeredCourseReps' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'email' },
              op: 'EQUAL',
              value: { stringValue: cleanEmail },
            },
          },
          limit: 5,
        },
      }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return { rep: null, error: true };
    }
    const rows = (await res.json().catch(() => null)) as Array<{
      document?: FirestoreRestDocument;
    }> | null;
    if (!Array.isArray(rows)) {
      return { rep: null, error: true };
    }
    let firstValid: ServerRegisteredCourseRep | null = null;
    for (const row of rows) {
      const parsed = parseFirestoreRegisteredCourseRepDoc(row?.document);
      if (!parsed) continue;
      courseRepGateState.reps.set(parsed.repKey, parsed);
      if (parsed.isActive && !firstValid) {
        firstValid = parsed;
      }
    }
    if (rows.length > 0) {
      persistCourseRepGateState();
    }
    return { rep: firstValid };
  } catch {
    return { rep: null, error: true };
  }
}

interface VerificationChallenge {
  email: string;
  codeHash: string;
  expiresAt: number;
  lastSentAt: number;
  attempts: number;
}

const emailVerificationChallenges = new Map<string, VerificationChallenge>();

setInterval(() => {
  const now = Date.now();
  for (const [uid, challenge] of emailVerificationChallenges.entries()) {
    if (challenge.expiresAt <= now) {
      emailVerificationChallenges.delete(uid);
    }
  }
  let prunedAttendance = false;
  for (const [sid, session] of liveAttendanceSessions.entries()) {
    if (now - session.updatedAtMs > ATTENDANCE_SESSION_TTL_MS) {
      liveAttendanceSessions.delete(sid);
      prunedAttendance = true;
    }
  }
  if (prunedAttendance) {
    persistLiveAttendanceSessions();
  }
  for (const [k, ts] of courseRepEmailCooldowns.entries()) {
    if (now - ts > OTP_TTL_MS) courseRepEmailCooldowns.delete(k);
  }
  for (const [k, ts] of courseRepResetCooldowns.entries()) {
    if (now - ts > OTP_TTL_MS) courseRepResetCooldowns.delete(k);
  }
}, 5 * 60 * 1000).unref();

function hashVerificationCode(uid: string, email: string, code: string): string {
  return crypto
    .createHmac('sha256', OTP_HMAC_SECRET)
    .update(`${uid}:${email.toLowerCase()}:${code}`)
    .digest('hex');
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getGmailTransporter() {
  const user = (process.env.GMAIL_USER || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
  const rawPass = (process.env.GMAIL_APP_PASSWORD || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
  const pass = rawPass.replace(/\s+/g, '');

  if (
    !user ||
    !pass ||
    user === 'MY_GMAIL_USER' ||
    rawPass === 'MY_GMAIL_APP_PASSWORD'
  ) {
    return null;
  }

  return {
    fromUser: user,
    transporter: nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
    }),
  };
}

// Strict Host / Origin allowlist to resist DNS spoofing and DNS rebinding attacks
function buildAllowedHosts(): Set<string> {
  const hosts = new Set<string>([
    `localhost:${PORT}`,
    `127.0.0.1:${PORT}`,
    `0.0.0.0:${PORT}`,
    `[::1]:${PORT}`,
    'localhost',
    '127.0.0.1',
    '0.0.0.0',
    'aistudio.google.com',
  ]);

  const appUrl = process.env.APP_URL;
  if (appUrl && appUrl !== 'MY_APP_URL') {
    try {
      const parsed = new URL(appUrl);
      hosts.add(parsed.host.toLowerCase());
      hosts.add(parsed.hostname.toLowerCase());
    } catch {
      // Ignore invalid APP_URL placeholder
    }
  }

  const extraHosts = process.env.ALLOWED_HOSTS;
  if (extraHosts) {
    for (const h of extraHosts.split(',')) {
      const clean = h.trim().toLowerCase();
      if (clean) hosts.add(clean);
    }
  }

  return hosts;
}

const ALLOWED_HOSTS = buildAllowedHosts();

function extractHostname(hostValue: string): string {
  const trimmed = hostValue.trim().toLowerCase();
  if (!trimmed) return '';
  if (trimmed.startsWith('[')) {
    const closeIdx = trimmed.indexOf(']');
    return closeIdx > 0 ? trimmed.slice(0, closeIdx + 1) : trimmed;
  }
  const colonIdx = trimmed.indexOf(':');
  return colonIdx >= 0 ? trimmed.slice(0, colonIdx) : trimmed;
}

const ALLOWED_HOST_SUFFIXES = [
  '.run.app',
  '.a.run.app',
  '.googleusercontent.com',
  '.aistudio.google.com',
  '.cloudworkstations.dev',
  '.web.app',
  '.firebaseapp.com',
];

function isSingleHostAllowed(rawHost: string): boolean {
  const normalized = rawHost.trim().toLowerCase();
  if (!normalized || /[\s/\\@]/.test(normalized)) return false;
  if (ALLOWED_HOSTS.has(normalized)) return true;

  const hostnameOnly = extractHostname(normalized);
  if (!hostnameOnly) return false;
  if (ALLOWED_HOSTS.has(hostnameOnly)) return true;

  if (!/^[a-z0-9.-]+$/.test(hostnameOnly)) return false;

  return ALLOWED_HOST_SUFFIXES.some(
    (suffix) => hostnameOnly.endsWith(suffix) && hostnameOnly.length > suffix.length
  );
}

function isAllowedHostHeader(hostHeader: string | string[] | undefined): boolean {
  if (!hostHeader) return false;
  const values = (Array.isArray(hostHeader) ? hostHeader : [hostHeader])
    .flatMap((v) => v.split(','))
    .map((v) => v.trim())
    .filter(Boolean);
  if (values.length === 0) return false;
  if (values.some((val) => /[\s/\\@]/.test(val))) return false;
  return values.some((val) => isSingleHostAllowed(val));
}

function dnsAndHostGuard(req: Request, res: Response, next: NextFunction): void {
  // Allow container startup/liveness health probes regardless of internal probe Host header
  if (req.method === 'GET' && req.path === '/api/health') {
    next();
    return;
  }

  const host = req.headers.host;
  if (!isAllowedHostHeader(host)) {
    res.status(403).json({ error: 'Rejected unrecognized Host header.' });
    return;
  }

  const forwardedHost = req.headers['x-forwarded-host'];
  if (forwardedHost && !isAllowedHostHeader(forwardedHost)) {
    res.status(403).json({ error: 'Rejected unrecognized forwarded host.' });
    return;
  }

  // Enforce Origin alignment on state-changing API routes to stop DNS rebinding / cross-site posts
  if (
    req.path.startsWith('/api/') &&
    ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase())
  ) {
    const origin = req.headers.origin;
    if (origin) {
      try {
        const parsedOrigin = new URL(origin);
        if (
          parsedOrigin.protocol !== 'https:' &&
          parsedOrigin.hostname !== 'localhost' &&
          parsedOrigin.hostname !== '127.0.0.1'
        ) {
          res.status(403).json({ error: 'Insecure origin protocol rejected.' });
          return;
        }
        if (!isSingleHostAllowed(parsedOrigin.host)) {
          res.status(403).json({ error: 'Cross-origin request rejected.' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Malformed Origin header.' });
        return;
      }
    }
  }

  next();
}

function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  // Enforce HTTPS (HSTS) and prevent DNS prefetching / MIME sniffing
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(self), microphone=(self), geolocation=()');
  if (
    req.path.startsWith('/api/auth/') ||
    req.path.startsWith('/api/attendance/course-rep/')
  ) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
  }
  next();
}

// Block known automated injection, credential-stuffing, scanner, and headless bot User-Agents on API routes
const BLOCKED_SCANNER_UA_RE =
  /\b(sqlmap|hydra|medusa|ncrack|nikto|dirbuster|gobuster|wpscan|acunetix|nessus|masscan|zgrab|wfuzz|ffuf|havij|pangolin|patator|brutespray|headlesschrome|phantomjs|slimerjs|casperjs|selenium|webdriver|scrapy|mechanize|libwww-perl|pycurl|httrack|siege|locust)\b/i;

// Bare scripting/bot HTTP clients blocked specifically on state-changing auth & attendance endpoints
const SCRIPTED_BOT_CLIENT_UA_RE =
  /^(python-requests|python-urllib|go-http-client|java\/|aiohttp|httpx|okhttp|axios\/|node-fetch|libcurl|curl\/)/i;

// SQL/NoSQL injection probe signatures strictly applied to identity/auth/attendance fields & query params
const INJECTION_PROBE_RE =
  /(\bunion\s+(all\s+)?select\b|\bselect\b.{0,40}\bfrom\b.{0,40}\b(users|students|information_schema|mysql|pg_catalog)\b|'\s*(or|and)\s+['"]?\d+['"]?\s*=\s*['"]?\d+|"\s*(or|and)\s+['"]?\d+['"]?\s*=\s*['"]?\d+|;\s*(drop|delete|truncate|alter|insert|update|exec|execute)\b|\b(sleep|benchmark|pg_sleep|extractvalue|updatexml)\s*\(|\bwaitfor\s+delay\b|\bxp_cmdshell\b|\/\*!|\/\*|\*\/|--\s|--$)/i;

function assertNoInjectionPayload(value: string, fieldName: string): void {
  if (!value) return;
  if (INJECTION_PROBE_RE.test(value)) {
    throw new Error(`Disallowed characters or query syntax detected in ${fieldName}.`);
  }
}

function isAllowedOriginHeader(originHeader: string): boolean {
  try {
    const parsed = new URL(originHeader);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    return isSingleHostAllowed(parsed.host);
  } catch {
    return false;
  }
}

function automatedScannerAndQueryGuard(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' && req.path === '/api/health') {
    next();
    return;
  }

  const ua = String(req.headers['user-agent'] || '').trim();
  if (ua && BLOCKED_SCANNER_UA_RE.test(ua)) {
    res.status(403).json({ error: 'Automated scanning or bot request blocked.' });
    return;
  }

  const isAuthOrAttendance =
    req.path.startsWith('/api/auth/') ||
    req.path.startsWith('/api/attendance/');
  const isMutation =
    req.method === 'POST' ||
    req.method === 'PUT' ||
    req.method === 'PATCH' ||
    req.method === 'DELETE';

  if (isAuthOrAttendance && isMutation) {
    if (!ua || SCRIPTED_BOT_CLIENT_UA_RE.test(ua)) {
      res.status(403).json({ error: 'Automated bot submission blocked. Please use a standard browser.' });
      return;
    }
    const originHeader = typeof req.headers.origin === 'string' ? req.headers.origin.trim() : '';
    if (originHeader && !isAllowedOriginHeader(originHeader)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }
  }

  // Strictly screen query parameters on auth & attendance routes for injection probes
  if (isAuthOrAttendance) {
    try {
      for (const [key, rawVal] of Object.entries(req.query)) {
        const vals = Array.isArray(rawVal) ? rawVal : [rawVal];
        for (const v of vals) {
          if (typeof v === 'string') {
            assertNoInjectionPayload(v, `query.${key}`);
          }
        }
      }
    } catch (err: unknown) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Invalid query parameter.',
      });
      return;
    }
  }

  next();
}

function timingSafeHexEqual(a: string, b: string): boolean {
  if (!a || !b || a.length !== b.length) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

async function applyAuthFailureJitter(): Promise<void> {
  const delayMs = 180 + crypto.randomInt(0, 140);
  await new Promise((resolve) => setTimeout(resolve, delayMs));
}

// Progressive brute-force / Hydra lockout store (per IP & per account)
const BRUTE_FORCE_WINDOW_MS = 15 * 60 * 1000;
const BRUTE_FORCE_LOCK_MS = 15 * 60 * 1000;

interface BruteForceEntry {
  failures: number;
  windowStart: number;
  lockedUntil: number;
}

const bruteForceBuckets = new Map<string, BruteForceEntry>();
const authActionIpBuckets = new Map<string, number[]>();

setInterval(() => {
  const now = Date.now();
  for (const [k, entry] of bruteForceBuckets.entries()) {
    if (entry.lockedUntil < now && now - entry.windowStart > BRUTE_FORCE_WINDOW_MS) {
      bruteForceBuckets.delete(k);
    }
  }
  const cutoff = now - BRUTE_FORCE_WINDOW_MS;
  for (const [k, times] of authActionIpBuckets.entries()) {
    const filtered = times.filter((t) => t > cutoff);
    if (filtered.length === 0) {
      authActionIpBuckets.delete(k);
    } else {
      authActionIpBuckets.set(k, filtered);
    }
  }
}, 5 * 60 * 1000).unref();

function getBruteForceRetryAfter(keys: string[]): number {
  const now = Date.now();
  let maxWait = 0;
  for (const key of keys) {
    const entry = bruteForceBuckets.get(key);
    if (entry && entry.lockedUntil > now) {
      const waitSec = Math.max(1, Math.ceil((entry.lockedUntil - now) / 1000));
      if (waitSec > maxWait) maxWait = waitSec;
    }
  }
  return maxWait;
}

function recordAuthFailure(keys: string[], maxFailures: number): number {
  const now = Date.now();
  let lockSeconds = 0;
  for (const key of keys) {
    let entry = bruteForceBuckets.get(key);
    if (!entry || now - entry.windowStart > BRUTE_FORCE_WINDOW_MS) {
      entry = { failures: 0, windowStart: now, lockedUntil: 0 };
    }
    entry.failures += 1;
    if (entry.failures >= maxFailures) {
      entry.lockedUntil = now + BRUTE_FORCE_LOCK_MS;
      lockSeconds = Math.max(lockSeconds, Math.ceil(BRUTE_FORCE_LOCK_MS / 1000));
    }
    bruteForceBuckets.set(key, entry);
  }
  return lockSeconds;
}

function clearAuthFailures(keys: string[]): void {
  for (const key of keys) {
    bruteForceBuckets.delete(key);
  }
}

function checkWindowedActionLimit(key: string, maxRequests: number): number {
  const now = Date.now();
  const cutoff = now - BRUTE_FORCE_WINDOW_MS;
  const times = (authActionIpBuckets.get(key) || []).filter((t) => t > cutoff);
  if (times.length >= maxRequests) {
    const retryAfter = Math.max(1, Math.ceil((times[0] + BRUTE_FORCE_WINDOW_MS - now) / 1000));
    authActionIpBuckets.set(key, times);
    return retryAfter;
  }
  times.push(now);
  authActionIpBuckets.set(key, times);
  return 0;
}

// Sliding-window Rate Limiter: max 30 requests per 60 seconds per client (180/min for classroom attendance)
interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

setInterval(() => {
  const cutoff = Date.now() - RATE_LIMIT_WINDOW_MS;
  for (const [key, bucket] of rateBuckets.entries()) {
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);
    if (bucket.timestamps.length === 0) {
      rateBuckets.delete(key);
    }
  }
}, RATE_LIMIT_WINDOW_MS).unref();

function rateLimitMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const now = Date.now();
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  const isAttendanceRoute = req.path.startsWith('/attendance/');
  const limitMax = isAttendanceRoute ? ATTENDANCE_RATE_LIMIT_MAX : RATE_LIMIT_MAX;
  const keyPrefix = isAttendanceRoute ? 'att:' : '';
  const key = req.student?.uid ? `${keyPrefix}uid:${req.student.uid}` : `${keyPrefix}ip:${clientIp}`;

  let bucket = rateBuckets.get(key);
  if (!bucket) {
    bucket = { timestamps: [] };
    rateBuckets.set(key, bucket);
  }

  bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

  const remainingBefore = Math.max(0, limitMax - bucket.timestamps.length);
  const resetSeconds = Math.ceil(
    (bucket.timestamps.length > 0
      ? bucket.timestamps[0] + RATE_LIMIT_WINDOW_MS - now
      : RATE_LIMIT_WINDOW_MS) / 1000
  );

  res.setHeader('RateLimit-Limit', String(limitMax));
  res.setHeader('RateLimit-Reset', String(Math.max(1, resetSeconds)));

  if (bucket.timestamps.length >= limitMax) {
    res.setHeader('RateLimit-Remaining', '0');
    res.setHeader('Retry-After', String(Math.max(1, resetSeconds)));
    res.status(429).json({
      error: `Rate limit exceeded. Maximum ${limitMax} requests per minute allowed.`,
    });
    return;
  }

  bucket.timestamps.push(now);
  res.setHeader('RateLimit-Remaining', String(Math.max(0, remainingBefore - 1)));
  next();
}

// Injection & Prototype Pollution Sanitizer
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizePayload(value: unknown, depth = 0): unknown {
  if (depth > 8) {
    throw new Error('Payload nesting depth exceeded.');
  }
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizePayload(item, depth + 1));
  }
  if (typeof value === 'object') {
    const clean: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_KEYS.has(k) || k.startsWith('$')) {
        throw new Error(`Disallowed input key detected: ${k}`);
      }
      clean[k] = sanitizePayload(v, depth + 1);
    }
    return clean;
  }
  throw new Error('Unsupported value type in request payload.');
}

function assertScalarString(value: unknown, fieldName: string, maxLength: number): string {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') {
    throw new Error(`Invalid type for ${fieldName}: expected string.`);
  }
  const trimmed = value.replace(/\0/g, '').trim();
  if (trimmed.length > maxLength) {
    throw new Error(`${fieldName} exceeds maximum allowed length (${maxLength} characters).`);
  }
  return trimmed;
}

const ALLOWED_ATTACHMENT_MIMES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/heic',
  'image/heif',
  'application/pdf',
  'text/plain',
  'text/csv',
  'text/markdown',
]);

// Cache Google's public Firebase x509 signing certificates with TLS & X.509 validation
let cachedCerts: Record<string, string> = {};
let certsExpiresAt = 0;

const PINNED_FIREBASE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

async function getFirebasePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (now < certsExpiresAt && Object.keys(cachedCerts).length > 0) {
    return cachedCerts;
  }

  const res = await fetch(PINNED_FIREBASE_CERTS_URL, {
    method: 'GET',
    redirect: 'error',
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public certificates (${res.status}).`);
  }

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Unexpected certificate response content type.');
  }

  const rawCerts = (await res.json()) as Record<string, unknown>;
  const verifiedCerts: Record<string, string> = {};

  for (const [kid, pem] of Object.entries(rawCerts)) {
    if (typeof pem !== 'string' || !pem.includes('BEGIN CERTIFICATE')) continue;
    const x509 = new crypto.X509Certificate(pem);
    const validFrom = Date.parse(x509.validFrom);
    const validTo = Date.parse(x509.validTo);
    if (Number.isFinite(validFrom) && Number.isFinite(validTo) && now >= validFrom && now <= validTo) {
      verifiedCerts[kid] = pem;
    }
  }

  if (Object.keys(verifiedCerts).length === 0) {
    throw new Error('No currently valid Firebase signing certificates found.');
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const match = cacheControl.match(/max-age=(\d+)/);
  const maxAgeSec = match ? Math.min(86400, parseInt(match[1], 10)) : 3600;
  cachedCerts = verifiedCerts;
  certsExpiresAt = now + maxAgeSec * 1000;
  return cachedCerts;
}

function decodeBase64Url(str: string): Buffer {
  const padded = str.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

interface VerifiedStudentClaims {
  uid: string;
  email: string;
  emailVerified: boolean;
}

async function verifyFirebaseIdToken(token: string): Promise<VerifiedStudentClaims> {
  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Invalid authentication token format.');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString('utf-8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf-8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('Unsupported token signing algorithm.');
  }

  const certs = await getFirebasePublicCerts();
  const certPem = certs[header.kid];
  if (!certPem) {
    throw new Error('Token signing key not found.');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  const isSigValid = verifier.verify(certPem, decodeBase64Url(signatureB64));
  if (!isSigValid) {
    throw new Error('Invalid token signature.');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('Session expired. Please sign in again.');
  }
  if (payload.iat && payload.iat > nowSec + 300) {
    throw new Error('Token issued-at timestamp is invalid.');
  }
  if (payload.aud !== FIREBASE_PROJECT_ID) {
    throw new Error('Token audience mismatch.');
  }
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error('Token issuer mismatch.');
  }
  if (!payload.sub || typeof payload.sub !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(payload.sub)) {
    throw new Error('Token invalid subject.');
  }

  return {
    uid: payload.sub,
    email: typeof payload.email === 'string' ? payload.email : '',
    emailVerified: Boolean(payload.email_verified),
  };
}

interface AuthenticatedRequest extends Request {
  student?: VerifiedStudentClaims;
  idToken?: string;
}

async function isAuthorizedAttendanceAdmin(
  email: string,
  idToken: string,
  uid?: string
): Promise<boolean> {
  const emailLower = email.trim().toLowerCase();
  if (!emailLower) return false;
  if (emailLower === PRIMARY_ATTENDANCE_ADMIN_EMAIL || ENV_ATTENDANCE_ADMIN_EMAILS.has(emailLower)) {
    return true;
  }

  if (uid) {
    const repCachedExpiry = verifiedCourseRepCache.get(uid);
    if (repCachedExpiry && repCachedExpiry > Date.now()) {
      return true;
    }
  }

  const cachedExpiry = verifiedAttendanceAdminCache.get(emailLower);
  if (cachedExpiry && cachedExpiry > Date.now()) {
    return true;
  }

  // Check if user is a camera-verified, unexpired Course Rep matching active secretVersion
  if (uid && /^[a-zA-Z0-9_-]{1,128}$/.test(uid)) {
    const repUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      FIREBASE_PROJECT_ID
    )}/databases/${encodeURIComponent(
      FIRESTORE_DATABASE_ID
    )}/documents/courseReps/${encodeURIComponent(uid)}`;
    const settingsUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      FIREBASE_PROJECT_ID
    )}/databases/${encodeURIComponent(
      FIRESTORE_DATABASE_ID
    )}/documents/courseRepSettings/active`;
    try {
      const [repRes, settingsRes] = await Promise.all([
        fetch(repUrl, {
          method: 'GET',
          redirect: 'error',
          headers: {
            Authorization: `Bearer ${idToken}`,
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(5000),
        }),
        fetch(settingsUrl, {
          method: 'GET',
          redirect: 'error',
          headers: {
            Authorization: `Bearer ${idToken}`,
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(5000),
        }),
      ]);
      if (repRes.ok && settingsRes.ok) {
        const repDoc = (await repRes.json().catch(() => null)) as {
          fields?: {
            repKey?: { stringValue?: string };
            cameraVerified?: { booleanValue?: boolean };
            secretVersion?: { integerValue?: string | number };
            grantHours?: { integerValue?: string | number };
            updatedAt?: { timestampValue?: string };
          };
        } | null;
        const settingsDoc = (await settingsRes.json().catch(() => null)) as {
          fields?: {
            secretVersion?: { integerValue?: string | number };
          };
        } | null;

        const repFields = repDoc?.fields;
        const repKey = (repFields?.repKey?.stringValue || '').trim();
        const activeVersion = Number(settingsDoc?.fields?.secretVersion?.integerValue || 0);
        const repVersion = Number(repFields?.secretVersion?.integerValue || 0);
        const grantHours = Number(repFields?.grantHours?.integerValue || 0);
        const updatedIso = repFields?.updatedAt?.timestampValue || '';
        const updatedAtMs = updatedIso ? Date.parse(updatedIso) : 0;
        const expiresAtMs = updatedAtMs + grantHours * 3600 * 1000;

        if (
          /^[a-f0-9]{24}$/.test(repKey) &&
          repFields?.cameraVerified?.booleanValue === true &&
          activeVersion >= 1 &&
          repVersion === activeVersion &&
          grantHours >= 1 &&
          updatedAtMs > 0 &&
          Date.now() < expiresAtMs
        ) {
          const regLookup = await fetchRegisteredCourseRepByKeyInFirestore(repKey, idToken);
          const regRep = regLookup.rep;
          if (
            regRep &&
            regRep.isActive &&
            (!regRep.email || regRep.email === emailLower)
          ) {
            const cacheUntil = Math.min(Date.now() + ADMIN_CHECK_CACHE_TTL_MS, expiresAtMs);
            verifiedCourseRepCache.set(uid, cacheUntil);
            return true;
          }
        }
      }
      verifiedCourseRepCache.delete(uid);
    } catch {
      // Fall through to attendanceAdmins check
    }
  }

  // Verify delegated admin entry directly via Firestore REST API using the caller's own ID token
  // (enforced by deployed firestore.rules without requiring extra IAM permissions on preview SA)
  if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(emailLower)) {
    return false;
  }
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_PROJECT_ID
  )}/databases/${encodeURIComponent(
    FIRESTORE_DATABASE_ID
  )}/documents/attendanceAdmins/${encodeURIComponent(emailLower)}`;

  try {
    const res = await fetch(docUrl, {
      method: 'GET',
      redirect: 'error',
      headers: {
        Authorization: `Bearer ${idToken}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      verifiedAttendanceAdminCache.set(emailLower, Date.now() + ADMIN_CHECK_CACHE_TTL_MS);
      return true;
    }
    verifiedAttendanceAdminCache.delete(emailLower);
    return false;
  } catch {
    return false;
  }
}

async function requireSignedInUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Student login required. Please sign in first.' });
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    const claims = await verifyFirebaseIdToken(token);
    req.student = claims;
    req.idToken = token;
    next();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    res.status(401).json({ error: msg });
  }
}

async function requireStudentAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Student login required. Please sign in to your MOUAU dashboard.' });
      return;
    }
    const token = authHeader.slice('Bearer '.length).trim();
    const claims = await verifyFirebaseIdToken(token);
    if (!claims.emailVerified) {
      res.status(403).json({ error: 'Verified email required to access student backend services.' });
      return;
    }
    req.student = claims;
    req.idToken = token;
    next();
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unauthorized';
    res.status(401).json({ error: msg });
  }
}

async function requireAttendanceAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const student = req.student;
  const idToken = req.idToken;
  if (!student || !idToken || !student.emailVerified) {
    res.status(401).json({ error: 'Verified admin sign-in required.' });
    return;
  }
  const allowed = await isAuthorizedAttendanceAdmin(student.email, idToken, student.uid);
  if (!allowed) {
    res.status(403).json({
      error: 'Restricted area: only verified Course Reps or authorized attendance admins can access this section.',
    });
    return;
  }
  next();
}

function requirePrimaryAttendanceAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const student = req.student;
  if (
    !student ||
    !student.emailVerified ||
    student.email.trim().toLowerCase() !== PRIMARY_ATTENDANCE_ADMIN_EMAIL
  ) {
    res.status(403).json({
      error: 'Only the primary owner can manage attendance admin access.',
    });
    return;
  }
  next();
}

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

class AiServiceError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'AiServiceError';
    this.status = status;
  }
}

function isTransientAiError(err: unknown): { isTransient: boolean; status: number } {
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: number }).status)
      : 0;
  const msg = err instanceof Error ? err.message : String(err);
  const isRateLimit = status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg);
  const isUnavailable =
    status === 503 || status === 500 || /UNAVAILABLE|high demand|temporar/i.test(msg);
  return {
    isTransient: isRateLimit || isUnavailable,
    status: isRateLimit ? 429 : 503,
  };
}

function getAiErrorStatusAndMessage(
  err: unknown,
  fallbackMessage: string
): { status: number; message: string } {
  if (err instanceof AiServiceError) {
    return { status: err.status, message: err.message };
  }
  const rawMsg = err instanceof Error ? err.message : fallbackMessage;
  if (rawMsg.includes('GEMINI_API_KEY')) {
    return { status: 503, message: rawMsg };
  }
  if (/API_KEY_INVALID|PERMISSION_DENIED/i.test(rawMsg)) {
    return {
      status: 503,
      message: 'Gemini API key is invalid or unauthorized. Please check Settings > Secrets.',
    };
  }
  const transient = isTransientAiError(err);
  if (transient.isTransient) {
    return {
      status: transient.status,
      message:
        transient.status === 429
          ? 'The AI service quota is temporarily busy. Please wait a few seconds and try again.'
          : 'The AI service is temporarily busy due to high demand. Please retry in a few seconds.',
    };
  }
  if (
    rawMsg.includes('Invalid') ||
    rawMsg.includes('Disallowed') ||
    rawMsg.includes('exceeds') ||
    rawMsg.includes('Unsupported')
  ) {
    return { status: 400, message: rawMsg };
  }
  return { status: 500, message: rawMsg || fallbackMessage };
}

function safeParseJsonResponse<T>(rawText: string, actionLabel: string): T {
  let cleaned = rawText.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
  }
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new AiServiceError(
      `The AI model returned an incomplete or invalid response while ${actionLabel}. Please try again.`,
      502
    );
  }
}

async function generateWithRetry(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  const delaysMs = [800, 1600];
  let lastErr: unknown;
  for (let attempt = 0; attempt <= delaysMs.length; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err: unknown) {
      lastErr = err;
      const transient = isTransientAiError(err);
      if (!transient.isTransient) {
        throw err;
      }
      if (attempt < delaysMs.length) {
        await new Promise((r) => setTimeout(r, delaysMs[attempt]));
      }
    }
  }

  // Fallback to gemini-3.5-flash-lite if primary model is temporarily overloaded
  if (params.model !== 'gemini-3.5-flash-lite') {
    try {
      const nextConfig = params.config ? { ...params.config } : undefined;
      if (nextConfig && 'thinkingConfig' in nextConfig) {
        delete (nextConfig as Record<string, unknown>).thinkingConfig;
      }
      return await ai.models.generateContent({
        ...params,
        model: 'gemini-3.5-flash-lite',
        config: nextConfig,
      });
    } catch (fallbackErr: unknown) {
      lastErr = fallbackErr;
    }
  }

  const finalTransient = isTransientAiError(lastErr);
  if (finalTransient.isTransient) {
    throw new AiServiceError(
      'The AI service is temporarily busy due to high demand. Please retry in a few seconds.',
      finalTransient.status
    );
  }
  throw lastErr;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(securityHeadersMiddleware);
  app.use(dnsAndHostGuard);
  app.use(automatedScannerAndQueryGuard);
  app.use(express.json({ limit: '16mb' }));

  // Handle malformed JSON payloads cleanly
  app.use((err: Error, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({ error: 'Malformed JSON request body.' });
      return;
    }
    next(err);
  });

  app.use('/api', rateLimitMiddleware);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      app: 'MOUAU Scholara',
      university: 'Michael Okpara University of Agriculture, Umudike',
      rateLimitPerMinute: RATE_LIMIT_MAX,
    });
  });

  app.post(
    '/api/auth/send-verification-code',
    requireSignedInUser,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const student = req.student;
        if (!student) {
          res.status(401).json({ error: 'Student login required.' });
          return;
        }
        if (student.emailVerified) {
          res.json({ ok: true, alreadyVerified: true });
          return;
        }
        if (!student.email) {
          res.status(400).json({ error: 'No email address is linked to this student account.' });
          return;
        }

        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        const ipRetry = checkWindowedActionLimit(`otp-send:ip:${clientIp}`, 10);
        if (ipRetry > 0) {
          res.setHeader('Retry-After', String(ipRetry));
          res.status(429).json({
            error: `Too many verification code requests from this network. Please wait ${ipRetry}s.`,
            retryAfterSeconds: ipRetry,
          });
          return;
        }

        const now = Date.now();
        const existing = emailVerificationChallenges.get(student.uid);
        if (existing && now - existing.lastSentAt < OTP_RESEND_COOLDOWN_MS) {
          const waitSec = Math.max(
            1,
            Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - existing.lastSentAt)) / 1000)
          );
          res.status(429).json({
            error: `Please wait ${waitSec}s before requesting another verification code.`,
            retryAfterSeconds: waitSec,
          });
          return;
        }

        const mailer = getGmailTransporter();
        if (!mailer) {
          res.json({
            ok: false,
            fallbackToLink: true,
            reason: 'smtp_not_configured',
          });
          return;
        }

        const { fromUser, transporter } = mailer;
        const code = crypto.randomInt(100000, 1000000).toString();
        const emailLower = student.email.toLowerCase();
        const safeEmail = escapeHtml(student.email);

        try {
          await transporter.sendMail({
            from: `"MOUAU Scholara" <${fromUser}>`,
            to: student.email,
            subject: 'MOUAU Scholara Email Verification Code',
            text: [
              'MOUAU Scholara — Student Email Verification',
              '',
              `Your 6-digit verification code is: ${code}`,
              '',
              'This code expires in 10 minutes. Enter it on the verification screen to activate your MOUAU Scholara workspace.',
              'If you did not create this account, you can safely ignore this email.',
            ].join('\n'),
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background-color: #f8fbf9; border: 1px solid #d4ecdc; border-radius: 16px; color: #0f172a;">
                <div style="font-size: 16px; font-weight: 700; color: #1d5c34; margin-bottom: 12px;">MOUAU Scholara</div>
                <h2 style="font-size: 18px; font-weight: 600; margin: 0 0 8px 0; color: #0f172a;">Verify your student email</h2>
                <p style="font-size: 14px; line-height: 1.5; color: #475569; margin: 0 0 18px 0;">
                  Enter the 6-digit verification code below to confirm <strong>${safeEmail}</strong> and unlock your MOUAU Scholara portal:
                </p>
                <div style="background-color: #eef8f1; border: 1px solid #cbe6d4; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 18px;">
                  <span style="font-family: 'Courier New', monospace; font-size: 30px; font-weight: 700; letter-spacing: 8px; color: #226e3f;">${code}</span>
                </div>
                <p style="font-size: 12px; line-height: 1.5; color: #64748b; margin: 0;">
                  This code expires in 10 minutes. If you did not request this code, you can ignore this email.
                </p>
              </div>
            `,
          });
        } catch (mailErr: unknown) {
          const mailMessage =
            mailErr instanceof Error ? mailErr.message : 'SMTP delivery unavailable.';
          const isSmtpAuth =
            /535|5\.7\.8|Invalid login|Username and Password not accepted|EAUTH/i.test(mailMessage);
          console.warn(
            `Gmail SMTP ${isSmtpAuth ? 'authentication' : 'delivery'} fallback in /api/auth/send-verification-code:`,
            isSmtpAuth
              ? 'Credentials rejected by Gmail (requires 16-character Google App Password). Falling back to Firebase verification link.'
              : mailMessage
          );
          res.json({
            ok: false,
            fallbackToLink: true,
            reason: isSmtpAuth ? 'smtp_auth_failed' : 'smtp_unavailable',
          });
          return;
        }

        emailVerificationChallenges.set(student.uid, {
          email: emailLower,
          codeHash: hashVerificationCode(student.uid, emailLower, code),
          expiresAt: now + OTP_TTL_MS,
          lastSentAt: now,
          attempts: 0,
        });

        res.json({
          ok: true,
          expiresInSeconds: Math.floor(OTP_TTL_MS / 1000),
          cooldownSeconds: Math.floor(OTP_RESEND_COOLDOWN_MS / 1000),
        });
      } catch (err: unknown) {
        console.error('Error in /api/auth/send-verification-code:', err);
        const message =
          err instanceof Error ? err.message : 'Unable to send verification code right now.';
        res.status(500).json({ error: message });
      }
    }
  );

  app.post(
    '/api/auth/verify-email-code',
    requireSignedInUser,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const student = req.student;
        if (!student) {
          res.status(401).json({ error: 'Student login required.' });
          return;
        }
        if (student.emailVerified) {
          res.json({ ok: true, verified: true });
          return;
        }
        if (!student.email) {
          res.status(400).json({ error: 'No email address is linked to this student account.' });
          return;
        }

        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        const lockKeys = [`otp-verify:ip:${clientIp}`, `otp-verify:uid:${student.uid}`];
        const lockedFor = getBruteForceRetryAfter(lockKeys);
        if (lockedFor > 0) {
          res.setHeader('Retry-After', String(lockedFor));
          res.status(429).json({
            error: `Too many failed attempts. Verification is temporarily locked for ${Math.ceil(lockedFor / 60)} minute(s).`,
            retryAfterSeconds: lockedFor,
          });
          return;
        }

        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const rawCodeInput = assertScalarString(sanitizedBody.code, 'code', 16);
        assertNoInjectionPayload(rawCodeInput, 'code');
        const rawCode = rawCodeInput.replace(/\s+/g, '');
        if (!/^\d{6}$/.test(rawCode)) {
          recordAuthFailure(lockKeys, 10);
          res.status(400).json({ error: 'Please enter the 6-digit verification code sent to your email.' });
          return;
        }

        const challenge = emailVerificationChallenges.get(student.uid);
        const now = Date.now();
        const emailLower = student.email.toLowerCase();

        if (!challenge || challenge.email !== emailLower) {
          res.status(400).json({
            error: 'No active verification code found. Click "Resend Verification Code" to get a new one.',
          });
          return;
        }

        if (now > challenge.expiresAt) {
          emailVerificationChallenges.delete(student.uid);
          res.status(400).json({
            error: 'That verification code has expired. Please request a new 6-digit code.',
          });
          return;
        }

        const expectedBuf = Buffer.from(challenge.codeHash, 'hex');
        const providedBuf = Buffer.from(
          hashVerificationCode(student.uid, emailLower, rawCode),
          'hex'
        );
        const matches =
          expectedBuf.length === providedBuf.length &&
          crypto.timingSafeEqual(expectedBuf, providedBuf);

        if (!matches) {
          recordAuthFailure(lockKeys, 10);
          await applyAuthFailureJitter();
          challenge.attempts += 1;
          const remaining = OTP_MAX_ATTEMPTS - challenge.attempts;
          if (remaining <= 0) {
            emailVerificationChallenges.delete(student.uid);
            res.status(429).json({
              error: 'Too many incorrect code attempts. Please request a new 6-digit code.',
            });
            return;
          }
          res.status(400).json({
            error: `Incorrect verification code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.`,
          });
          return;
        }

        clearAuthFailures(lockKeys);
        await adminAuth.updateUser(student.uid, { emailVerified: true });
        emailVerificationChallenges.delete(student.uid);

        res.json({ ok: true, verified: true });
      } catch (err: unknown) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code || '')
            : '';
        const message =
          err instanceof Error ? err.message : 'Unable to verify email code right now.';
        if (
          code.includes('insufficient-permission') ||
          /PERMISSION_DENIED|insufficient permission|403/i.test(message)
        ) {
          console.warn(
            'Firebase Admin updateUser unavailable in /api/auth/verify-email-code; falling back to Firebase email verification link.'
          );
          res.status(403).json({
            fallbackToLink: true,
            error: 'Please use the email verification link sent to your inbox to finish verifying your account.',
          });
          return;
        }
        console.error('Error in /api/auth/verify-email-code:', err);
        const status =
          message.includes('Invalid') ||
          message.includes('Disallowed') ||
          message.includes('exceeds')
            ? 400
            : 500;
        res.status(status).json({ error: message });
      }
    }
  );

  app.post(
    '/api/solve',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const question = assertScalarString(sanitizedBody.question, 'question', 20000);
        const courseCode = assertScalarString(sanitizedBody.courseCode, 'courseCode', 30) || 'GST 111';
        const courseTitle =
          assertScalarString(sanitizedBody.courseTitle, 'courseTitle', 160) || 'University Coursework';
        const college =
          assertScalarString(sanitizedBody.college, 'college', 160) ||
          'Michael Okpara University of Agriculture, Umudike';
        const department =
          assertScalarString(sanitizedBody.department, 'department', 120) || 'General Studies';
        const level = assertScalarString(sanitizedBody.level, 'level', 40) || '100 Level';
        const mode =
          assertScalarString(sanitizedBody.mode, 'mode', 60) || 'Step-by-Step Solution';

        let cleanAttachment: { mimeType: string; data: string } | null = null;
        if (sanitizedBody.attachment !== undefined && sanitizedBody.attachment !== null) {
          if (typeof sanitizedBody.attachment !== 'object' || Array.isArray(sanitizedBody.attachment)) {
            res.status(400).json({ error: 'Invalid attachment payload.' });
            return;
          }
          const att = sanitizedBody.attachment as Record<string, unknown>;
          const mimeType = assertScalarString(att.mimeType, 'attachment.mimeType', 100);
          const data = assertScalarString(att.data, 'attachment.data', 14_000_000);
          if (!ALLOWED_ATTACHMENT_MIMES.has(mimeType)) {
            res.status(400).json({ error: 'Unsupported attachment file type.' });
            return;
          }
          if (!/^[A-Za-z0-9+/=]+$/.test(data)) {
            res.status(400).json({ error: 'Attachment data must be valid base64.' });
            return;
          }
          cleanAttachment = { mimeType, data };
        }

        if (!question && !cleanAttachment) {
          res.status(400).json({
            error: 'Please enter an assignment prompt, course question, or attach a file.',
          });
          return;
        }

        const ai = getGeminiClient();

        const systemInstruction = [
          `You are a senior university lecturer and precision assignment solver at Michael Okpara University of Agriculture, Umudike (MOUAU), Abia State, Nigeria.`,
          `College: ${college} | Department: ${department} | Course: ${courseCode} — ${courseTitle} (${level}).`,
          `Respond in the requested academic mode: "${mode}".`,
          `Fast & Accurate Assignment Protocol:`,
          `- Read every numbered item, sub-question (a, b, c), or MCQ option in text, photos, or PDFs—never skip any question.`,
          `- Compute carefully and verify results internally (substitute algebraic roots back, check signs, dimensional units, stoichiometry, and Nigerian/Igbo orthography where relevant) before writing the final answer.`,
          `- Put concise, ready-to-submit final answers cleanly in "finalAnswer" (numbered to match the question) and show clear step-by-step workings in "stepByStep".`,
          `- Align explanations with Nigerian NUC / MOUAU university curriculum standards and grading expectations.`,
          `- Use clean Markdown with LaTeX math delimiters: inline math with $...$ and display equations with $$...$$.`,
          `- For engineering, agriculture, veterinary medicine, and natural sciences, include SI units and dimensional checks.`,
          `- For computer science & engineering coding tasks, provide clean runnable code with time/space complexity.`,
          `- For General Studies (GST/GSS), Igbo (IGB), Management Sciences, and Education essays, give accurate grammar/morpheme/cultural classifications and clear structure.`,
        ].join('\n');

        const promptText = [
          `Course: ${courseCode}: ${courseTitle}`,
          `College: ${college}`,
          `Department: ${department}`,
          `Student Level: ${level}`,
          `Output Mode: ${mode}`,
          ``,
          `Assignment / Course Question:`,
          question ||
            'Examine the attached assignment file/image and provide a full university-grade solution.',
        ].join('\n');

        const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> =
          [];
        if (cleanAttachment) {
          parts.push({ inlineData: cleanAttachment });
        }
        parts.push({ text: promptText });

        const response = await generateWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: 'A concise academic title for this MOUAU assignment or lecture topic.',
                },
                finalAnswer: {
                  type: Type.STRING,
                  description: 'Direct final answer, result, or thesis summary in Markdown/LaTeX.',
                },
                stepByStep: {
                  type: Type.STRING,
                  description:
                    'Complete step-by-step derivation, code, analysis, or lecture walkthrough in Markdown/LaTeX.',
                },
                keyConcepts: {
                  type: Type.ARRAY,
                  description: 'Up to 6 core formulas, principles, or laws applied in this course.',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      formulaOrRule: { type: Type.STRING },
                      explanation: { type: Type.STRING },
                    },
                    required: ['name', 'formulaOrRule', 'explanation'],
                  },
                },
                verificationChecklist: {
                  type: Type.ARRAY,
                  description: '3 to 5 verification checks before the student submits this assignment.',
                  items: { type: Type.STRING },
                },
              },
              required: [
                'title',
                'finalAnswer',
                'stepByStep',
                'keyConcepts',
                'verificationChecklist',
              ],
            },
          },
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          res
            .status(502)
            .json({ error: 'The model returned an empty response. Please try again.' });
          return;
        }

        const parsed = safeParseJsonResponse<Record<string, unknown>>(
          rawText,
          'solving this assignment'
        );
        res.json(parsed);
      } catch (err: unknown) {
        console.error('Error in /api/solve:', err);
        const { status, message } = getAiErrorStatusAndMessage(
          err,
          'Unexpected server error while solving assignment.'
        );
        res.status(status).json({ error: message });
      }
    }
  );

  app.post(
    '/api/followup',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const courseCode = assertScalarString(sanitizedBody.courseCode, 'courseCode', 30) || 'GST 111';
        const courseTitle =
          assertScalarString(sanitizedBody.courseTitle, 'courseTitle', 160) || 'Coursework';
        const level = assertScalarString(sanitizedBody.level, 'level', 40) || '100 Level';
        const originalQuestion = assertScalarString(
          sanitizedBody.originalQuestion,
          'originalQuestion',
          20000
        );
        const previousAnswer = assertScalarString(
          sanitizedBody.previousAnswer,
          'previousAnswer',
          75000
        );
        const followUpQuestion = assertScalarString(
          sanitizedBody.followUpQuestion,
          'followUpQuestion',
          25000
        );

        if (!followUpQuestion) {
          res.status(400).json({ error: 'Follow-up question cannot be empty.' });
          return;
        }

        const rawHistory = Array.isArray(sanitizedBody.history) ? sanitizedBody.history : [];
        if (rawHistory.length > 50) {
          res.status(400).json({ error: 'Conversation history exceeds limit.' });
          return;
        }

        const historyText = rawHistory
          .map((item) => {
            if (!item || typeof item !== 'object') return '';
            const msg = item as Record<string, unknown>;
            const role = msg.role === 'user' ? 'Student' : 'Lecturer';
            const text = assertScalarString(msg.text, 'history.text', 25000);
            return text ? `${role}: ${text}` : '';
          })
          .filter(Boolean)
          .join('\n\n');

        const ai = getGeminiClient();

        const prompt = [
          `Course: ${courseCode}: ${courseTitle} (${level}) — MOUAU`,
          ``,
          `Original Assignment / Question:`,
          originalQuestion,
          ``,
          `Previously Provided Solution:`,
          previousAnswer,
          historyText ? `\nEarlier Follow-Up Discussion:\n${historyText}` : '',
          ``,
          `Student's New Follow-Up Question:`,
          followUpQuestion,
        ].join('\n');

        const response = await generateWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are a patient MOUAU university lecturer answering a student follow-up question about their coursework or assignment. Format math with $...$ and $$...$$ LaTeX delimiters and clear Markdown.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
          },
        });

        res.json({ reply: (response.text ?? '').trim() });
      } catch (err: unknown) {
        console.error('Error in /api/followup:', err);
        const { status, message } = getAiErrorStatusAndMessage(
          err,
          'Unexpected error answering follow-up question.'
        );
        res.status(status).json({ error: message });
      }
    }
  );

  app.post(
    '/api/teach',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const courseCode = assertScalarString(sanitizedBody.courseCode, 'courseCode', 30) || 'GST 111';
        const courseTitle =
          assertScalarString(sanitizedBody.courseTitle, 'courseTitle', 160) || 'University Course';
        const college =
          assertScalarString(sanitizedBody.college, 'college', 160) ||
          'Michael Okpara University of Agriculture, Umudike';
        const department =
          assertScalarString(sanitizedBody.department, 'department', 120) || 'General Studies';
        const level = assertScalarString(sanitizedBody.level, 'level', 40) || '100 Level';
        const topic = assertScalarString(sanitizedBody.topic, 'topic', 200);

        if (!topic) {
          res.status(400).json({ error: 'Please select or enter a lecture topic to teach.' });
          return;
        }

        const ai = getGeminiClient();

        const systemInstruction = [
          `You are a distinguished university professor delivering an exhaustive, textbook-grade lecture module at Michael Okpara University of Agriculture, Umudike (MOUAU), Abia State, Nigeria.`,
          `College: ${college} | Department: ${department} | Course: ${courseCode} — ${courseTitle} (${level}).`,
          `Detailed Teaching Mandate:`,
          `- Teach the selected module thoroughly from first principles so a student studying independently masters both deep theory and MOUAU exam problem-solving.`,
          `- Align directly with Nigerian NUC CCMAS / MOUAU undergraduate & postgraduate standards.`,
          `- Structure "lectureNotes" into clear numbered Markdown sections:`,
          `  1. Core Definitions, Terminology & Physical/Conceptual Intuition`,
          `  2. Theoretical Foundations, Governing Laws & Step-by-Step Derivations`,
          `  3. Summary Reference Table or Comparison Matrix (Markdown table)`,
          `  4. Nigerian / West African & MOUAU Applied Context`,
          `  5. Common Exam Pitfalls & How Lecturers Grade This Topic`,
          `- Use crisp Markdown headings and LaTeX math delimiters ($...$ inline, $$...$$ block).`,
          `- Provide 3 progressively challenging worked classroom examples (Foundational, Intermediate, Exam-Level) with complete step-by-step solutions in "workedExamples", incorporating trigonometric/sine ($\\sin$) or cyclic/quantitative modeling examples wherever waves, angles, vectors, seasonal cycles, or oscillations apply.`,
          `- Provide 4 to 5 exam-style self-check tutorial questions with full worked solutions in "practiceQuestions".`,
        ].join('\n');

        const prompt = [
          `Deliver a complete, detailed university teaching module for:`,
          `Course: ${courseCode} — ${courseTitle}`,
          `College: ${college}`,
          `Department: ${department}`,
          `Level: ${level}`,
          `Selected Module / Topic: ${topic}`,
        ].join('\n');

        const response = await generateWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                topic: {
                  type: Type.STRING,
                  description: 'Clean formal title of the selected lecture module.',
                },
                overview: {
                  type: Type.STRING,
                  description: 'Detailed executive introduction explaining the scope, prerequisites, and real-world relevance of this module.',
                },
                learningObjectives: {
                  type: Type.ARRAY,
                  description: '5 to 6 measurable student learning outcomes for this module.',
                  items: { type: Type.STRING },
                },
                lectureNotes: {
                  type: Type.STRING,
                  description:
                    'Exhaustive, multi-section lecture notes in Markdown and LaTeX covering definitions, laws/derivations, comparison tables, Nigerian/MOUAU applications, and common exam pitfalls.',
                },
                workedExamples: {
                  type: Type.STRING,
                  description:
                    'Three detailed worked classroom examples (Foundational, Intermediate, Exam-Level) with complete step-by-step solutions in Markdown and LaTeX.',
                },
                practiceQuestions: {
                  type: Type.ARRAY,
                  description: '4 to 5 tutorial/exam self-check questions with complete worked model answers.',
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      answer: { type: Type.STRING },
                    },
                    required: ['question', 'answer'],
                  },
                },
              },
              required: [
                'topic',
                'overview',
                'learningObjectives',
                'lectureNotes',
                'workedExamples',
                'practiceQuestions',
              ],
            },
          },
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          res.status(502).json({ error: 'Empty response received while generating lecture notes.' });
          return;
        }

        const parsed = safeParseJsonResponse<Record<string, unknown>>(
          rawText,
          'generating lecture notes'
        );
        res.json(parsed);
      } catch (err: unknown) {
        console.error('Error in /api/teach:', err);
        const { status, message } = getAiErrorStatusAndMessage(
          err,
          'Unexpected server error while generating lecture.'
        );
        res.status(status).json({ error: message });
      }
    }
  );

  app.post(
    '/api/cbt',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const courseCode = assertScalarString(sanitizedBody.courseCode, 'courseCode', 30) || 'GST 111';
        const courseTitle =
          assertScalarString(sanitizedBody.courseTitle, 'courseTitle', 160) || 'University Course';
        const college =
          assertScalarString(sanitizedBody.college, 'college', 160) ||
          'Michael Okpara University of Agriculture, Umudike';
        const level = assertScalarString(sanitizedBody.level, 'level', 40) || '100 Level';
        const topic =
          assertScalarString(sanitizedBody.topic, 'topic', 200) || 'Comprehensive Course Syllabus';
        const rawCount = Number(sanitizedBody.questionCount ?? 10);
        const questionCount = Number.isFinite(rawCount)
          ? Math.max(5, Math.min(15, Math.round(rawCount)))
          : 10;

        const ai = getGeminiClient();

        const systemInstruction = [
          `You are an MOUAU Computer-Based Test (CBT) exam question author at Michael Okpara University of Agriculture, Umudike.`,
          `Create ${questionCount} authentic university-level multiple-choice questions for ${courseCode} — ${courseTitle} (${level}, ${college}).`,
          `Rules:`,
          `- Each question must have exactly 4 distinct answer options (no A./B. prefixes inside option strings) and 1 unambiguous correctIndex (0, 1, 2, or 3).`,
          `- Use clean Markdown and LaTeX math ($...$) where appropriate.`,
          `- Tag each question with a concise "topicTag" (2 to 5 words) so weak topics can be diagnosed when missed.`,
          `- Include a clear, concise "explanation" showing why the correct answer is right.`,
        ].join('\n');

        const prompt = `Generate ${questionCount} CBT exam questions for ${courseCode} (${courseTitle}) focusing on: ${topic}.`;

        const response = await generateWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.MEDIUM },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      question: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                      topicTag: { type: Type.STRING },
                    },
                    required: ['question', 'options', 'correctIndex', 'explanation', 'topicTag'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          res.status(502).json({ error: 'Empty response received while generating CBT exam.' });
          return;
        }

        const parsed = safeParseJsonResponse<{ questions?: Array<Record<string, unknown>> }>(
          rawText,
          'generating CBT questions'
        );
        const cleanQuestions = (Array.isArray(parsed.questions) ? parsed.questions : [])
          .slice(0, 15)
          .map((q) => {
            const opts = Array.isArray(q.options)
              ? q.options.map((o) => String(o)).slice(0, 4)
              : [];
            while (opts.length < 4) opts.push('None of the above');
            const idx = Number(q.correctIndex);
            return {
              question: String(q.question || ''),
              options: opts,
              correctIndex: Number.isInteger(idx) && idx >= 0 && idx <= 3 ? idx : 0,
              explanation: String(q.explanation || ''),
              topicTag: String(q.topicTag || topic).slice(0, 60),
            };
          });

        res.json({ questions: cleanQuestions });
      } catch (err: unknown) {
        console.error('Error in /api/cbt:', err);
        const { status, message } = getAiErrorStatusAndMessage(
          err,
          'Unexpected server error while generating CBT quiz.'
        );
        res.status(status).json({ error: message });
      }
    }
  );

  app.post(
    '/api/flashcards',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const courseCode = assertScalarString(sanitizedBody.courseCode, 'courseCode', 30) || 'GST 111';
        const courseTitle =
          assertScalarString(sanitizedBody.courseTitle, 'courseTitle', 160) || 'University Course';
        const level = assertScalarString(sanitizedBody.level, 'level', 40) || '100 Level';
        const topic = assertScalarString(sanitizedBody.topic, 'topic', 200);
        const lectureExcerpt = assertScalarString(
          sanitizedBody.lectureExcerpt,
          'lectureExcerpt',
          15000
        );

        if (!topic) {
          res.status(400).json({ error: 'Please provide a course topic for flashcards.' });
          return;
        }

        const ai = getGeminiClient();

        const systemInstruction = [
          `You are creating high-yield active-recall study flashcards for an MOUAU student studying ${courseCode} — ${courseTitle} (${level}).`,
          `Create 10 crisp flashcards (front = concise prompt, formula recall, or definition question; back = clear, accurate answer using Markdown & LaTeX $...$).`,
        ].join('\n');

        const prompt = [
          `Course: ${courseCode} — ${courseTitle}`,
          `Topic: ${topic}`,
          lectureExcerpt ? `Reference Notes:\n${lectureExcerpt}` : '',
        ]
          .filter(Boolean)
          .join('\n\n');

        const response = await generateWithRetry(ai, {
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                cards: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      front: { type: Type.STRING },
                      back: { type: Type.STRING },
                    },
                    required: ['front', 'back'],
                  },
                },
              },
              required: ['cards'],
            },
          },
        });

        const rawText = (response.text ?? '').trim();
        if (!rawText) {
          res.status(502).json({ error: 'Empty response received while generating flashcards.' });
          return;
        }

        const parsed = safeParseJsonResponse<{ cards?: Array<{ front?: string; back?: string }> }>(
          rawText,
          'generating flashcards'
        );
        const cleanCards = (Array.isArray(parsed.cards) ? parsed.cards : [])
          .filter((c) => c && typeof c.front === 'string' && typeof c.back === 'string')
          .slice(0, 20)
          .map((c) => ({
            front: String(c.front).slice(0, 1000),
            back: String(c.back).slice(0, 2000),
          }));

        res.json({ cards: cleanCards });
      } catch (err: unknown) {
        console.error('Error in /api/flashcards:', err);
        const { status, message } = getAiErrorStatusAndMessage(
          err,
          'Unexpected server error while generating flashcards.'
        );
        res.status(status).json({ error: message });
      }
    }
  );

  // Interactive Free-Tier AI Study Assistant (SSE Streaming)
  app.post(
    '/api/ai/chat',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const message = assertScalarString(sanitizedBody.message, 'message', 25000);
        const modelModeRaw = assertScalarString(sanitizedBody.modelMode, 'modelMode', 20);
        const skillModeRaw = assertScalarString(sanitizedBody.skillMode, 'skillMode', 24);
        const speedModeRaw = assertScalarString(sanitizedBody.speedMode, 'speedMode', 20);
        const scopeRaw = assertScalarString(sanitizedBody.scope, 'scope', 20);
        const courseCode = assertScalarString(sanitizedBody.courseCode, 'courseCode', 30) || 'GST 111';
        const courseTitle =
          assertScalarString(sanitizedBody.courseTitle, 'courseTitle', 160) || 'University Coursework';
        const college =
          assertScalarString(sanitizedBody.college, 'college', 160) ||
          'Michael Okpara University of Agriculture, Umudike';
        const department =
          assertScalarString(sanitizedBody.department, 'department', 120) || 'General Studies';
        const level = assertScalarString(sanitizedBody.level, 'level', 40) || '100 Level';

        const skillMode: 'assignment' | 'tutor' | 'quick' =
          skillModeRaw === 'quick' || modelModeRaw === 'fast'
            ? 'quick'
            : skillModeRaw === 'tutor'
            ? 'tutor'
            : 'assignment';
        const speedMode: 'fast' | 'accurate' = speedModeRaw === 'fast' ? 'fast' : 'accurate';

        const modelName =
          skillMode === 'quick' ? 'gemini-3.5-flash-lite' : 'gemini-4-hydrogen';
        const scope = scopeRaw === 'general' ? 'general' : 'course';

        let cleanAttachment: { mimeType: string; data: string } | null = null;
        if (sanitizedBody.attachment !== undefined && sanitizedBody.attachment !== null) {
          if (typeof sanitizedBody.attachment !== 'object' || Array.isArray(sanitizedBody.attachment)) {
            res.status(400).json({ error: 'Invalid attachment payload.' });
            return;
          }
          const att = sanitizedBody.attachment as Record<string, unknown>;
          const mimeType = assertScalarString(att.mimeType, 'attachment.mimeType', 100);
          const data = assertScalarString(att.data, 'attachment.data', 14_000_000);
          if (!ALLOWED_ATTACHMENT_MIMES.has(mimeType)) {
            res.status(400).json({ error: 'Unsupported attachment file type.' });
            return;
          }
          if (!/^[A-Za-z0-9+/=]+$/.test(data)) {
            res.status(400).json({ error: 'Attachment data must be valid base64.' });
            return;
          }
          cleanAttachment = { mimeType, data };
        }

        if (!message && !cleanAttachment) {
          res.status(400).json({
            error: 'Please enter a message or attach a photo, PDF, or study file.',
          });
          return;
        }

        const rawHistory = Array.isArray(sanitizedBody.history) ? sanitizedBody.history : [];
        if (rawHistory.length > 30) {
          res.status(400).json({ error: 'Conversation history exceeds 30 turns. Start a new chat.' });
          return;
        }

        const contents: Array<{
          role: 'user' | 'model';
          parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }>;
        }> = [];

        for (const entry of rawHistory) {
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
          const item = entry as Record<string, unknown>;
          const role = item.role === 'model' ? 'model' : 'user';
          const text = assertScalarString(item.text, 'history.text', 25000);
          if (!text) continue;
          contents.push({
            role,
            parts: [{ text }],
          });
        }

        const currentParts: Array<
          { text: string } | { inlineData: { mimeType: string; data: string } }
        > = [];
        if (cleanAttachment) {
          currentParts.push({ inlineData: cleanAttachment });
        }
        currentParts.push({
          text:
            message ||
            'Examine the attached assignment photo, PDF, or file carefully and solve every numbered question accurately step by step.',
        });
        contents.push({
          role: 'user',
          parts: currentParts,
        });

        const baseContext =
          scope === 'course'
            ? `Active Course Context: ${courseCode} — ${courseTitle} (${level}, ${department}, ${college}).`
            : `Study Scope: General University & STEM Assistant across MOUAU disciplines and Nigerian NUC CCMAS curriculum.`;

        const systemInstruction =
          skillMode === 'assignment'
            ? [
                `You are MOUAU Scholara AI — a fast, high-precision university assignment solver for Michael Okpara University of Agriculture, Umudike (MOUAU), Nigeria.`,
                baseContext,
                `Assignment-Solving & Accuracy Protocol:`,
                `1. **Cover Every Question**: Answer every numbered item, sub-part (a, b, c...), or multiple-choice question in the prompt or attached photo/PDF without skipping.`,
                `2. **Direct Final Answers First**: Start with a crisp "### Final Answers" summary listing each numbered final result, letter option, or concise answer clearly.`,
                `3. **Step-by-Step Worked Solutions**: Follow with "### Step-by-Step Solution" showing exact formulas, substitutions, intermediate arithmetic, grammar rules, or runnable code.`,
                `4. **Self-Verification Check**: Before finalizing each result, mentally substitute answers back into the original equation, verify SI units & significant figures, check Igbo diacritics/grammar or English parts of speech, and end with a short "### Accuracy Check" confirming the checks pass.`,
                `5. **Clean Formatting**: Use Markdown headings, numbered lists, and LaTeX math ($...$ inline, $$...$$ block). Be direct and concise—no filler.`,
              ].join('\n')
            : skillMode === 'quick'
            ? [
                `You are MOUAU Scholara AI in Instant Fast-Drill Mode for MOUAU students.`,
                baseContext,
                `Deliver ultra-fast, accurate, well-structured answers, definitions, MCQs, or summaries using crisp Markdown and LaTeX ($...$ / $$...$$). Keep responses tight and easy to scan.`,
              ].join('\n')
            : [
                `You are MOUAU Scholara AI, a knowledgeable and encouraging university academic tutor at Michael Okpara University of Agriculture, Umudike (MOUAU), Nigeria.`,
                baseContext,
                `Guidelines:`,
                `- Teach from first principles with clear Markdown and LaTeX math ($...$ inline, $$...$$ block).`,
                `- When reviewing uploaded photos, handwritten sheets, or PDFs, transcribe key parts if needed, explain step by step, and highlight common exam pitfalls.`,
              ].join('\n');

        const ai = getGeminiClient();
        const streamConfig =
          modelName === 'gemini-4-hydrogen'
            ? {
                systemInstruction,
                thinkingConfig: {
                  thinkingLevel:
                    speedMode === 'fast' ? ThinkingLevel.LOW : ThinkingLevel.MEDIUM,
                },
              }
            : {
                systemInstruction,
              };

        // Establish stream with retry & automatic fallback to gemini-3.5-flash-lite before writing SSE headers
        const delaysMs = [700, 1500];
        let stream: Awaited<ReturnType<GoogleGenAI['models']['generateContentStream']>> | null = null;
        let resolvedModel = modelName;
        let lastStreamInitErr: unknown = null;

        for (let attempt = 0; attempt <= delaysMs.length; attempt++) {
          try {
            stream = await ai.models.generateContentStream({
              model: modelName,
              contents,
              config: streamConfig,
            });
            break;
          } catch (err: unknown) {
            lastStreamInitErr = err;
            const transient = isTransientAiError(err);
            if (!transient.isTransient) {
              throw err;
            }
            if (attempt < delaysMs.length) {
              await new Promise((r) => setTimeout(r, delaysMs[attempt]));
            }
          }
        }

        if (!stream && modelName !== 'gemini-3.5-flash-lite') {
          try {
            resolvedModel = 'gemini-3.5-flash-lite';
            stream = await ai.models.generateContentStream({
              model: resolvedModel,
              contents,
              config: { systemInstruction },
            });
          } catch (fallbackErr: unknown) {
            lastStreamInitErr = fallbackErr;
          }
        }

        if (!stream) {
          if (lastStreamInitErr) throw lastStreamInitErr;
          res.status(502).json({ error: 'Unable to open AI stream. Please retry.' });
          return;
        }

        let clientClosed = false;
        res.on('close', () => {
          if (!res.writableEnded) {
            clientClosed = true;
          }
        });

        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();

        let emittedAny = false;
        try {
          for await (const chunk of stream) {
            if (clientClosed) break;
            const chunkText = chunk.text ?? '';
            if (chunkText) {
              emittedAny = true;
              res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunkText })}\n\n`);
            }
          }
          if (!clientClosed) {
            if (!emittedAny) {
              res.write(
                `data: ${JSON.stringify({
                  type: 'error',
                  error: 'The AI model returned an empty response. Please rephrase and try again.',
                })}\n\n`
              );
            } else {
              res.write(`data: ${JSON.stringify({ type: 'done', model: resolvedModel })}\n\n`);
            }
            res.end();
          }
        } catch (streamErr: unknown) {
          console.error('Stream error in /api/ai/chat:', streamErr);
          if (!clientClosed) {
            const { message: friendlyStreamErr } = getAiErrorStatusAndMessage(
              streamErr,
              'Stream interrupted while generating response.'
            );
            res.write(`data: ${JSON.stringify({ type: 'error', error: friendlyStreamErr })}\n\n`);
            res.end();
          }
        }
      } catch (err: unknown) {
        console.error('Error in /api/ai/chat:', err);
        const { status, message: friendlyMsg } = getAiErrorStatusAndMessage(
          err,
          'Unexpected server error while contacting AI model.'
        );
        if (!res.headersSent) {
          res.status(status).json({ error: friendlyMsg });
        } else {
          res.write(`data: ${JSON.stringify({ type: 'error', error: friendlyMsg })}\n\n`);
          res.end();
        }
      }
    }
  );

  // =========================================================================
  // Class Attendance (Admin-Restricted Management + Geofenced QR Check-In)
  // =========================================================================

  app.get(
    '/api/attendance/access',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const student = req.student;
      const idToken = req.idToken;
      if (!student || !idToken) {
        res.status(401).json({ error: 'Student login required.' });
        return;
      }
      const isPrimaryAdmin =
        student.email.trim().toLowerCase() === PRIMARY_ATTENDANCE_ADMIN_EMAIL;
      const allowed =
        isPrimaryAdmin ||
        (await isAuthorizedAttendanceAdmin(student.email, idToken, student.uid));
      res.json({ ok: true, allowed, isPrimaryAdmin });
    }
  );

  app.post(
    '/api/attendance/course-rep/verify',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      try {
        const student = req.student;
        const idToken = req.idToken;
        if (!student || !idToken) {
          res.status(401).json({ error: 'Student login required.' });
          return;
        }
        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        const lockKeys = [`rep-verify:ip:${clientIp}`, `rep-verify:uid:${student.uid}`];
        const lockedFor = getBruteForceRetryAfter(lockKeys);
        if (lockedFor > 0) {
          res.setHeader('Retry-After', String(lockedFor));
          res.status(429).json({
            error: `Too many failed Course Rep verification attempts. Please wait ${Math.ceil(lockedFor / 60)} minute(s) before trying again.`,
            retryAfterSeconds: lockedFor,
          });
          return;
        }

        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const matricRaw = assertScalarString(
          sanitizedBody.matricNumber,
          'matricNumber',
          40
        );
        assertNoInjectionPayload(matricRaw, 'matricNumber');
        const matricNumber = matricRaw.toUpperCase();
        const photoDataUrl = assertScalarString(
          sanitizedBody.photoDataUrl,
          'photoDataUrl',
          3_000_000
        );
        const rawAccessCode = assertScalarString(
          sanitizedBody.accessCode,
          'accessCode',
          32
        );
        assertNoInjectionPayload(rawAccessCode, 'accessCode');
        const verifiedCode = rawAccessCode
          .replace(/[^a-fA-F0-9]/g, '')
          .toLowerCase()
          .slice(0, 8);

        if (matricNumber.length < 5) {
          res.status(400).json({
            error: 'Please enter a valid MOUAU Registration / Matric Number.',
          });
          return;
        }
        if (verifiedCode.length !== 8) {
          res.status(400).json({
            error: 'Please enter your 8-character Course Rep Access Code.',
          });
          return;
        }
        if (
          !/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]{200,}$/.test(
            photoDataUrl
          )
        ) {
          res.status(400).json({
            error: 'A live camera snap photo is required for Course Rep sign-in.',
          });
          return;
        }

        const repKey = computeRepKeyServer(matricNumber);
        const firestoreLookup = await fetchRegisteredCourseRepByKeyInFirestore(repKey, idToken);
        const rep = firestoreLookup.rep || (!firestoreLookup.networkError && !firestoreLookup.found ? null : courseRepGateState.reps.get(repKey) || null);

        if (!rep) {
          res.status(403).json({
            error:
              'This registration number is not on the approved Course Rep list. Ask your coordinator or lecturer to register you first.',
          });
          return;
        }
        if (!rep.isActive) {
          res.status(403).json({
            error:
              'Your Course Rep access is currently inactive. Ask your coordinator or lecturer to re-enable it.',
          });
          return;
        }
        if (rep.email) {
          const callerEmail = (student.email || '').trim().toLowerCase();
          if (!student.emailVerified || callerEmail !== rep.email) {
            res.status(403).json({
              error:
                'This Course Rep registration belongs to another email account. Sign in with your registered Course Rep email.',
            });
            return;
          }
        }

        if (!courseRepGateState.accessSecret) {
          res.status(503).json({
            error:
              'Course Rep verification codes are not active on this server yet. Ask your primary coordinator to open the app once to sync.',
          });
          return;
        }

        const nowMs = Date.now();
        const periodMs = Math.max(60, courseRepGateState.periodSeconds) * 1000;
        const currentCode = computeCourseRepCodeForMemberServer(
          courseRepGateState.accessSecret,
          rep.repKey,
          rep.normalizedName,
          courseRepGateState.periodSeconds,
          nowMs
        ).rawCode;
        const previousCode = computeCourseRepCodeForMemberServer(
          courseRepGateState.accessSecret,
          rep.repKey,
          rep.normalizedName,
          courseRepGateState.periodSeconds,
          nowMs - periodMs
        ).rawCode;
        const codeMatches =
          timingSafeHexEqual(verifiedCode, currentCode) ||
          timingSafeHexEqual(verifiedCode, previousCode);
        if (!codeMatches) {
          const lockSec = recordAuthFailure(lockKeys, 5);
          await applyAuthFailureJitter();
          if (lockSec > 0) {
            res.setHeader('Retry-After', String(lockSec));
            res.status(429).json({
              error: `Too many invalid access code attempts. Course Rep verification is locked for ${Math.ceil(lockSec / 60)} minute(s).`,
              retryAfterSeconds: lockSec,
            });
            return;
          }
          res.status(403).json({
            error:
              'Invalid or expired Course Rep access code for this registration number. Tap "Email My Code" (or "Get My Code" in Attendance) for a fresh code.',
          });
          return;
        }

        clearAuthFailures(lockKeys);
        const photoHash = crypto.createHash('sha256').update(photoDataUrl).digest('hex');

        res.json({
          ok: true,
          matricNumber,
          repKey,
          photoHash,
          verifiedCode,
          cameraVerified: true,
        });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to verify Course Rep details.',
        });
      }
    }
  );

  app.post(
    '/api/attendance/course-rep/invalidate',
    requireStudentAuth,
    requirePrimaryAttendanceAdmin,
    (req: Request, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const targetUid = assertScalarString(sanitizedBody.uid, 'uid', 128);
        if (targetUid) {
          verifiedCourseRepCache.delete(targetUid);
        } else {
          verifiedCourseRepCache.clear();
        }
        res.json({ ok: true });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to refresh Course Rep cache.',
        });
      }
    }
  );

  // Sync full Course Rep gate config & roster from primary coordinator
  app.post(
    '/api/attendance/course-rep/sync',
    requireStudentAuth,
    requirePrimaryAttendanceAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const accessSecret = assertScalarString(
          sanitizedBody.accessSecret,
          'accessSecret',
          128
        ).toLowerCase();
        const periodSecondsRaw = Number(sanitizedBody.periodSeconds);
        const grantHoursRaw = Number(sanitizedBody.grantHours);
        const secretVersionRaw = Number(sanitizedBody.secretVersion);

        if (!/^[a-f0-9]{32,128}$/.test(accessSecret)) {
          res.status(400).json({ error: 'Invalid Course Rep access secret format.' });
          return;
        }
        if (!Number.isFinite(periodSecondsRaw) || periodSecondsRaw < 60 || periodSecondsRaw > 86400) {
          res.status(400).json({ error: 'Invalid Course Rep rotation period.' });
          return;
        }
        if (!Number.isFinite(grantHoursRaw) || grantHoursRaw < 1 || grantHoursRaw > 720) {
          res.status(400).json({ error: 'Invalid Course Rep grant duration.' });
          return;
        }
        if (!Number.isFinite(secretVersionRaw) || secretVersionRaw < 1) {
          res.status(400).json({ error: 'Invalid Course Rep secret version.' });
          return;
        }

        courseRepGateState.accessSecret = accessSecret;
        courseRepGateState.periodSeconds = Math.floor(periodSecondsRaw);
        courseRepGateState.grantHours = Math.floor(grantHoursRaw);
        courseRepGateState.secretVersion = Math.floor(secretVersionRaw);

        if (Array.isArray(sanitizedBody.reps)) {
          const nextMap = new Map<string, ServerRegisteredCourseRep>();
          for (const rawItem of sanitizedBody.reps.slice(0, 500)) {
            if (!rawItem || typeof rawItem !== 'object') continue;
            const entry = rawItem as Record<string, unknown>;
            const matricNumber = assertScalarString(entry.matricNumber, 'matricNumber', 40).toUpperCase();
            const fullName = assertScalarString(entry.fullName, 'fullName', 120).replace(/\s+/g, ' ');
            const email = assertScalarString(entry.email, 'email', 254).toLowerCase();
            const createdByEmail = assertScalarString(
              entry.createdByEmail,
              'createdByEmail',
              254
            ).toLowerCase();
            if (matricNumber.length < 5 || fullName.length < 2) continue;
            const repKey = computeRepKeyServer(matricNumber);
            nextMap.set(repKey, {
              repKey,
              matricNumber,
              fullName,
              normalizedName: fullName.toLowerCase(),
              email: /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(email) ? email : '',
              isActive: entry.isActive !== false,
              createdByEmail,
              updatedAtMs: Date.now(),
            });
          }
          courseRepGateState.reps = nextMap;
        }

        if (Array.isArray(sanitizedBody.adminEmails)) {
          const nextAdmins = new Set<string>();
          for (const rawAdminEmail of sanitizedBody.adminEmails.slice(0, 1000)) {
            if (typeof rawAdminEmail !== 'string') continue;
            const clean = rawAdminEmail.trim().toLowerCase().slice(0, 254);
            if (/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(clean)) {
              nextAdmins.add(clean);
            }
          }
          courseRepGateState.adminEmails = nextAdmins;
        }

        persistCourseRepGateState();
        res.json({ ok: true, count: courseRepGateState.reps.size });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to sync Course Rep settings.',
        });
      }
    }
  );

  // Sync roster additions/removals strictly from primary owner (never exposes accessSecret)
  app.post(
    '/api/attendance/course-rep/sync-roster',
    requireStudentAuth,
    requirePrimaryAttendanceAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const student = req.student;
        if (!student) {
          res.status(401).json({ error: 'Sign-in required.' });
          return;
        }
        const callerEmail = student.email.trim().toLowerCase();
        const isPrimary = callerEmail === PRIMARY_ATTENDANCE_ADMIN_EMAIL;
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;

        const upsertRaw = Array.isArray(sanitizedBody.upsert) ? sanitizedBody.upsert : [];
        const removeRaw = Array.isArray(sanitizedBody.removeRepKeys)
          ? sanitizedBody.removeRepKeys
          : [];

        for (const rawItem of upsertRaw.slice(0, 200)) {
          if (!rawItem || typeof rawItem !== 'object') continue;
          const entry = rawItem as Record<string, unknown>;
          const matricNumber = assertScalarString(entry.matricNumber, 'matricNumber', 40).toUpperCase();
          const fullName = assertScalarString(entry.fullName, 'fullName', 120).replace(/\s+/g, ' ');
          const email = assertScalarString(entry.email, 'email', 254).toLowerCase();
          if (matricNumber.length < 5 || fullName.length < 2) continue;
          const repKey = computeRepKeyServer(matricNumber);
          const existing = courseRepGateState.reps.get(repKey);
          if (existing && !isPrimary && existing.createdByEmail && existing.createdByEmail !== callerEmail) {
            continue;
          }
          courseRepGateState.reps.set(repKey, {
            repKey,
            matricNumber,
            fullName,
            normalizedName: fullName.toLowerCase(),
            email: /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(email) ? email : '',
            isActive: entry.isActive !== false,
            createdByEmail: existing?.createdByEmail || callerEmail,
            updatedAtMs: Date.now(),
          });
        }

        for (const rawKey of removeRaw.slice(0, 100)) {
          if (typeof rawKey !== 'string') continue;
          const cleanKey = rawKey.trim().toLowerCase();
          if (!/^[a-f0-9]{24}$/.test(cleanKey)) continue;
          const existing = courseRepGateState.reps.get(cleanKey);
          if (!existing) continue;
          if (!isPrimary && existing.createdByEmail && existing.createdByEmail !== callerEmail) {
            continue;
          }
          courseRepGateState.reps.delete(cleanKey);
        }

        persistCourseRepGateState();
        res.json({ ok: true, count: courseRepGateState.reps.size });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to sync Course Rep roster.',
        });
      }
    }
  );

  // Check if current verified user's own email matches a registered Course Rep entry (or staff coordinator)
  app.get(
    '/api/attendance/course-rep/check-self',
    requireStudentAuth,
    async (req: AuthenticatedRequest, res: Response) => {
      const student = req.student;
      const idToken = req.idToken;
      if (!student || !student.emailVerified || !student.email) {
        res.json({ ok: true, eligible: false });
        return;
      }
      const callerEmail = student.email.trim().toLowerCase();
      const isPrimaryAdmin = callerEmail === PRIMARY_ATTENDANCE_ADMIN_EMAIL;
      if (
        isPrimaryAdmin ||
        (idToken && (await isAuthorizedAttendanceAdmin(student.email, idToken, student.uid)))
      ) {
        res.json({ ok: true, eligible: true, isStaff: true, fullName: '' });
        return;
      }

      if (idToken) {
        const fsLookup = await findRegisteredCourseRepByEmailInFirestore(callerEmail, idToken);
        if (!fsLookup.error) {
          if (fsLookup.rep) {
            res.json({
              ok: true,
              eligible: true,
              isStaff: false,
              matricNumber: fsLookup.rep.matricNumber,
              fullName: fsLookup.rep.fullName,
            });
            return;
          }
          res.json({ ok: true, eligible: false });
          return;
        }
      }

      for (const rep of courseRepGateState.reps.values()) {
        if (rep.isActive && rep.email && rep.email === callerEmail) {
          res.json({
            ok: true,
            eligible: true,
            isStaff: false,
            matricNumber: rep.matricNumber,
            fullName: rep.fullName,
          });
          return;
        }
      }
      res.json({ ok: true, eligible: false });
    }
  );

  // Automated Email Delivery (or verified-session auto-claim fallback) for pre-listed Course Reps
  app.post(
    '/api/attendance/course-rep/send-code',
    async (req: Request, res: Response) => {
      try {
        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        const ipRetry = checkWindowedActionLimit(`rep-send:ip:${clientIp}`, 10);
        if (ipRetry > 0) {
          res.setHeader('Retry-After', String(ipRetry));
          res.status(429).json({
            error: `Too many code requests from this network. Please wait ${ipRetry}s.`,
            retryAfterSeconds: ipRetry,
          });
          return;
        }

        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const honeypot = assertScalarString(sanitizedBody.website, 'website', 200);
        if (honeypot.trim().length > 0) {
          res.status(400).json({ error: 'Unable to process this request.' });
          return;
        }
        const matricRaw = assertScalarString(
          sanitizedBody.matricNumber,
          'matricNumber',
          40
        );
        assertNoInjectionPayload(matricRaw, 'matricNumber');
        const matricNumber = matricRaw.toUpperCase();
        const suppliedEmailRaw = assertScalarString(sanitizedBody.email, 'email', 254);
        assertNoInjectionPayload(suppliedEmailRaw, 'email');
        const suppliedEmail = suppliedEmailRaw.toLowerCase();

        if (matricNumber.length < 5) {
          res.status(400).json({
            error: 'Enter your Registration / Matric Number first.',
          });
          return;
        }

        const repKey = computeRepKeyServer(matricNumber);
        const now = Date.now();
        const lastSent = courseRepEmailCooldowns.get(repKey) || 0;
        if (now - lastSent < COURSE_REP_EMAIL_COOLDOWN_MS) {
          const waitSec = Math.max(
            1,
            Math.ceil((COURSE_REP_EMAIL_COOLDOWN_MS - (now - lastSent)) / 1000)
          );
          res.status(429).json({
            error: `Please wait ${waitSec}s before requesting another code.`,
            retryAfterSeconds: waitSec,
          });
          return;
        }

        let callerToken = '';
        let callerClaims: VerifiedStudentClaims | null = null;
        const authHeader = req.headers.authorization || '';
        if (authHeader.startsWith('Bearer ')) {
          callerToken = authHeader.slice('Bearer '.length).trim();
          try {
            callerClaims = await verifyFirebaseIdToken(callerToken);
          } catch {
            callerToken = '';
          }
        }

        let rep = courseRepGateState.reps.get(repKey) || null;
        if (callerToken) {
          const fsLookup = await fetchRegisteredCourseRepByKeyInFirestore(repKey, callerToken);
          if (fsLookup.rep) {
            rep = fsLookup.rep;
          } else if (fsLookup.found === false && !fsLookup.networkError) {
            rep = null;
          }
        }

        if (!rep && !callerToken && courseRepGateState.reps.size === 0) {
          res.status(503).json({
            error: 'Course Rep lookup is still warming up. Please sign in with your Course Rep email first, or ask your coordinator to open the app once.',
          });
          return;
        }

        if (!rep || !rep.isActive) {
          res.status(404).json({
            error: 'No registered Course Rep found for this registration number.',
          });
          return;
        }

        if (!rep.email) {
          res.status(400).json({
            error: 'No email address is linked to this Course Rep yet. Ask your coordinator or lecturer to add your email.',
          });
          return;
        }

        if (suppliedEmail && suppliedEmail !== rep.email) {
          res.status(403).json({
            error: 'The email address provided does not match this Course Rep record.',
          });
          return;
        }

        if (!courseRepGateState.accessSecret) {
          res.status(503).json({
            error: 'Course Rep access codes are not ready on this server yet. Ask your primary coordinator to open the app once to activate.',
          });
          return;
        }

        const callerOwnsRegisteredEmail = Boolean(
          callerClaims &&
            callerClaims.emailVerified &&
            callerClaims.email.trim().toLowerCase() === rep.email
        );

        const computed = computeCourseRepCodeForMemberServer(
          courseRepGateState.accessSecret,
          rep.repKey,
          rep.normalizedName,
          courseRepGateState.periodSeconds,
          now
        );

        const preferInstant = sanitizedBody.preferInstant === true;
        if (preferInstant && callerOwnsRegisteredEmail) {
          res.json({
            ok: true,
            delivery: 'verified_session',
            accessCode: computed.formattedCode,
            sentToMasked: maskEmailAddress(rep.email),
            expiresInSeconds: computed.remainingSeconds,
            cooldownSeconds: 5,
          });
          return;
        }

        const mailer = getGmailTransporter();
        if (mailer) {
          const { fromUser, transporter } = mailer;
          const safeName = escapeHtml(rep.fullName);
          const safeMatric = escapeHtml(rep.matricNumber);
          const validMinutes = Math.max(1, Math.ceil(computed.remainingSeconds / 60));

          try {
            await transporter.sendMail({
              from: `"MOUAU Scholara" <${fromUser}>`,
              to: rep.email,
              subject: `MOUAU Scholara — Course Rep Access Code (${rep.matricNumber})`,
              text: [
                `MOUAU Scholara — Course Rep Access Code`,
                '',
                `Hello ${rep.fullName} (${rep.matricNumber}),`,
                '',
                `Your personal Course Rep access code is: ${computed.formattedCode}`,
                '',
                `Valid for approximately ${validMinutes} minute(s). Enter this code with your registration number and live camera snap on the Course Rep login tab.`,
                'Do not share this code with anyone.',
              ].join('\n'),
              html: `
                <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background-color: #f8fbf9; border: 1px solid #d4ecdc; border-radius: 16px; color: #0f172a;">
                  <div style="font-size: 15px; font-weight: 700; color: #1d5c34; margin-bottom: 10px;">MOUAU Scholara</div>
                  <h2 style="font-size: 18px; font-weight: 600; margin: 0 0 8px 0; color: #0f172a;">Your Course Rep Access Code</h2>
                  <p style="font-size: 13px; line-height: 1.5; color: #475569; margin: 0 0 16px 0;">
                    Hello <strong>${safeName}</strong> (<span style="font-family: monospace;">${safeMatric}</span>), use this personal code with your live camera photo to sign in as a Course Rep:
                  </p>
                  <div style="background-color: #eef8f1; border: 1px solid #cbe6d4; border-radius: 12px; padding: 16px; text-align: center; margin-bottom: 16px;">
                    <span style="font-family: 'Courier New', monospace; font-size: 28px; font-weight: 700; letter-spacing: 5px; color: #226e3f;">${computed.formattedCode}</span>
                  </div>
                  <p style="font-size: 12px; line-height: 1.5; color: #64748b; margin: 0;">
                    Valid for approximately ${validMinutes} minute(s). Keep this code private.
                  </p>
                </div>
              `,
            });

            courseRepEmailCooldowns.set(repKey, now);
            res.json({
              ok: true,
              delivery: 'email',
              sentToMasked: maskEmailAddress(rep.email),
              expiresInSeconds: computed.remainingSeconds,
              cooldownSeconds: Math.floor(COURSE_REP_EMAIL_COOLDOWN_MS / 1000),
            });
            return;
          } catch (mailErr) {
            console.warn('Course Rep email delivery fallback:', mailErr);
            if (!callerOwnsRegisteredEmail) {
              res.status(503).json({
                error: 'Sign in with your verified email first to claim your Course Rep code, or check email configuration.',
                needsVerifiedSignIn: true,
              });
              return;
            }
          }
        }

        if (callerOwnsRegisteredEmail) {
          res.json({
            ok: true,
            delivery: 'verified_session',
            accessCode: computed.formattedCode,
            sentToMasked: maskEmailAddress(rep.email),
            expiresInSeconds: computed.remainingSeconds,
            cooldownSeconds: 5,
          });
          return;
        }

        res.status(503).json({
          error: 'Sign in first using your verified Course Rep email to receive your code automatically.',
          needsVerifiedSignIn: true,
        });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to send Course Rep code right now.',
        });
      }
    }
  );

  // Send Course Rep password reset link strictly when the email is registered on the backend
  app.post(
    '/api/attendance/course-rep/request-reset',
    async (req: Request, res: Response) => {
      try {
        const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
        const ipRetry = checkWindowedActionLimit(`rep-reset:ip:${clientIp}`, 8);
        if (ipRetry > 0) {
          res.setHeader('Retry-After', String(ipRetry));
          res.status(429).json({
            error: `Too many password reset requests from this network. Please wait ${ipRetry}s.`,
            retryAfterSeconds: ipRetry,
          });
          return;
        }

        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const honeypot = assertScalarString(sanitizedBody.website, 'website', 200);
        if (honeypot.trim().length > 0) {
          res.status(400).json({ error: 'Unable to process this request.' });
          return;
        }

        const emailRaw = assertScalarString(sanitizedBody.email, 'email', 254);
        assertNoInjectionPayload(emailRaw, 'email');
        const email = emailRaw.trim().toLowerCase();
        if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(email)) {
          res.status(400).json({ error: 'Please enter a valid email address.' });
          return;
        }

        let safeContinueUrl = '';
        const continueUrlRaw = assertScalarString(sanitizedBody.continueUrl, 'continueUrl', 512).trim();
        if (continueUrlRaw) {
          try {
            const parsedUrl = new URL(continueUrlRaw);
            if (
              (parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:') &&
              isAllowedOriginHeader(parsedUrl.origin)
            ) {
              safeContinueUrl = parsedUrl.toString();
            }
          } catch {
            safeContinueUrl = '';
          }
        }

        const now = Date.now();
        const lastSent = courseRepResetCooldowns.get(email) || 0;
        if (now - lastSent < COURSE_REP_EMAIL_COOLDOWN_MS) {
          const waitSec = Math.max(
            1,
            Math.ceil((COURSE_REP_EMAIL_COOLDOWN_MS - (now - lastSent)) / 1000)
          );
          res.setHeader('Retry-After', String(waitSec));
          res.status(429).json({
            error: `Please wait ${waitSec}s before requesting another reset link.`,
            retryAfterSeconds: waitSec,
          });
          return;
        }

        const genericMessage =
          'If this email is registered for Course Rep access, a password reset link has been sent. Check your inbox and spam folder.';

        const isRegistered = isCourseRepEmailRegisteredOnBackend(email);
        if (
          !isRegistered &&
          courseRepGateState.reps.size === 0 &&
          courseRepGateState.adminEmails.size === 0
        ) {
          res.status(503).json({
            error: 'Course Rep directory is still warming up on the server. Please ask your coordinator to open the portal once to activate it, then try again.',
          });
          return;
        }

        courseRepResetCooldowns.set(email, now);

        if (!isRegistered) {
          res.json({ ok: true, message: genericMessage });
          return;
        }

        if (!FIREBASE_WEB_API_KEY) {
          res.status(503).json({
            error: 'Password reset email service is not configured on this server yet.',
          });
          return;
        }

        const sendOobReset = async (continueUrlToUse?: string) => {
          const payload: Record<string, string> = {
            requestType: 'PASSWORD_RESET',
            email,
          };
          if (continueUrlToUse) {
            payload.continueUrl = continueUrlToUse;
          }
          const fbRes = await fetch(
            `https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${encodeURIComponent(
              FIREBASE_WEB_API_KEY
            )}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
              signal: AbortSignal.timeout(8000),
            }
          );
          const fbData = (await fbRes.json().catch(() => ({}))) as {
            error?: { message?: string };
          };
          return { ok: fbRes.ok, message: String(fbData?.error?.message || '') };
        };

        let result = await sendOobReset(safeContinueUrl || undefined);
        if (
          !result.ok &&
          safeContinueUrl &&
          (result.message.includes('INVALID_CONTINUE_URI') ||
            result.message.includes('UNAUTHORIZED_DOMAIN'))
        ) {
          result = await sendOobReset(undefined);
        }

        if (!result.ok) {
          if (result.message.includes('EMAIL_NOT_FOUND')) {
            res.json({ ok: true, message: genericMessage });
            return;
          }
          if (result.message.includes('TOO_MANY_ATTEMPTS_TRY_LATER')) {
            res.status(429).json({
              error: 'Too many password reset attempts. Please wait a few minutes and try again.',
            });
            return;
          }
          console.error('Course Rep password reset send error:', result.message || 'unknown');
          res.status(502).json({
            error: 'Unable to send the password reset link right now. Please try again shortly.',
          });
          return;
        }

        res.json({ ok: true, message: genericMessage });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to process password reset request.',
        });
      }
    }
  );

  app.post(
    '/api/attendance/admins/invalidate',
    requireStudentAuth,
    requirePrimaryAttendanceAdmin,
    (req: Request, res: Response) => {
      try {
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const targetEmail = assertScalarString(sanitizedBody.email, 'email', 128).toLowerCase();
        if (targetEmail) {
          verifiedAttendanceAdminCache.delete(targetEmail);
        } else {
          verifiedAttendanceAdminCache.clear();
        }
        res.json({ ok: true });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to refresh admin cache.',
        });
      }
    }
  );

  app.get(
    '/api/attendance/users',
    requireStudentAuth,
    requirePrimaryAttendanceAdmin,
    async (_req: AuthenticatedRequest, res: Response) => {
      try {
        const result = await adminAuth.listUsers(1000);
        const users = result.users
          .filter((u) => Boolean(u.email))
          .map((u) => ({
            uid: u.uid,
            email: (u.email || '').trim().toLowerCase(),
            displayName: (u.displayName || '').trim(),
            emailVerified: Boolean(u.emailVerified),
          }));
        res.json({ ok: true, users });
      } catch {
        // Starter-tier projects without Auth IAM rely on Firestore /registeredUsers directory
        res.json({ ok: true, users: [] });
      }
    }
  );

  app.post(
    '/api/attendance/sessions/activate',
    requireStudentAuth,
    requireAttendanceAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const student = req.student;
        if (!student) {
          res.status(401).json({ error: 'Student login required.' });
          return;
        }
        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        const sessionId = assertScalarString(sanitizedBody.sessionId, 'sessionId', 120);
        const courseCode = assertScalarString(sanitizedBody.courseCode, 'courseCode', 30);
        const courseTitle = assertScalarString(sanitizedBody.courseTitle, 'courseTitle', 160);
        const venue = assertScalarString(sanitizedBody.venue, 'venue', 120);
        const lecturerName = assertScalarString(sanitizedBody.lecturerName, 'lecturerName', 120);
        const isOpen =
          typeof sanitizedBody.isOpen === 'boolean' ? sanitizedBody.isOpen : true;

        if (!/^[a-zA-Z0-9_-]{3,120}$/.test(sessionId)) {
          res.status(400).json({ error: 'Invalid attendance session identifier.' });
          return;
        }
        if (!courseCode || !courseTitle || !venue || !lecturerName) {
          res.status(400).json({
            error: 'Course code, course title, venue, and lecturer name are required.',
          });
          return;
        }

        const existingMatricsRaw = Array.isArray(sanitizedBody.existingMatrics)
          ? sanitizedBody.existingMatrics
          : [];
        const nowMs = Date.now();
        let session = liveAttendanceSessions.get(sessionId);

        if (session && session.ownerUid !== null && session.ownerUid !== student.uid) {
          res.status(403).json({ error: 'You do not own this attendance session.' });
          return;
        }

        if (!session) {
          session = {
            sessionId,
            ownerUid: student.uid,
            courseCode,
            courseTitle,
            venue,
            lecturerName,
            rotationSeconds: 0,
            isOpen,
            qrToken: generateAttendanceQrToken(),
            qrVersion: 1,
            createdAtMs: nowMs,
            updatedAtMs: nowMs,
            records: [],
            seenMatrics: new Set<string>(),
            seenIpHashes: new Set<string>(),
          };
          liveAttendanceSessions.set(sessionId, session);
        } else {
          session.ownerUid = student.uid;
          session.courseCode = courseCode;
          session.courseTitle = courseTitle;
          session.venue = venue;
          session.lecturerName = lecturerName;
          session.rotationSeconds = 0;
          session.isOpen = isOpen;
          if (!session.qrToken) {
            session.qrToken = generateAttendanceQrToken();
            session.qrVersion = Math.max(1, session.qrVersion || 1);
          }
          session.updatedAtMs = nowMs;
        }

        for (const item of existingMatricsRaw.slice(0, 500)) {
          if (typeof item === 'string' && item.trim()) {
            session.seenMatrics.add(normalizeMatricKey(item));
          }
        }

        persistLiveAttendanceSessions();

        res.json({
          ok: true,
          sessionId: session.sessionId,
          isOpen: session.isOpen,
          qrToken: session.qrToken,
          qrVersion: session.qrVersion,
          records: session.records,
        });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to activate attendance session.',
        });
      }
    }
  );

  app.get(
    '/api/attendance/sessions/:sessionId/live',
    requireStudentAuth,
    requireAttendanceAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const student = req.student;
      if (!student) {
        res.status(401).json({ error: 'Student login required.' });
        return;
      }
      const sessionId = String(req.params.sessionId || '').trim();
      const session = liveAttendanceSessions.get(sessionId);
      if (!session) {
        res.status(404).json({ error: 'Live attendance session not active on server.' });
        return;
      }
      if (session.ownerUid !== null && session.ownerUid !== student.uid) {
        res.status(403).json({ error: 'Access denied to this attendance session.' });
        return;
      }
      if (session.ownerUid === null) {
        session.ownerUid = student.uid;
      }

      session.updatedAtMs = Date.now();
      res.json({
        ok: true,
        sessionId: session.sessionId,
        isOpen: session.isOpen,
        qrToken: session.qrToken,
        qrVersion: session.qrVersion,
        records: session.records,
      });
    }
  );

  app.post(
    '/api/attendance/sessions/:sessionId/rotate-qr',
    requireStudentAuth,
    requireAttendanceAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const student = req.student;
      if (!student) {
        res.status(401).json({ error: 'Student login required.' });
        return;
      }
      const sessionId = String(req.params.sessionId || '').trim();
      const session = liveAttendanceSessions.get(sessionId);
      if (!session) {
        res.status(404).json({ error: 'Live attendance session not active.' });
        return;
      }
      if (session.ownerUid !== null && session.ownerUid !== student.uid) {
        res.status(403).json({ error: 'Access denied to this attendance session.' });
        return;
      }
      if (session.ownerUid === null) {
        session.ownerUid = student.uid;
      }
      session.qrToken = generateAttendanceQrToken();
      session.qrVersion = (session.qrVersion || 1) + 1;
      session.updatedAtMs = Date.now();
      persistLiveAttendanceSessions();

      res.json({
        ok: true,
        sessionId: session.sessionId,
        isOpen: session.isOpen,
        qrToken: session.qrToken,
        qrVersion: session.qrVersion,
        records: session.records,
      });
    }
  );

  app.post(
    '/api/attendance/sessions/:sessionId/toggle',
    requireStudentAuth,
    requireAttendanceAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      try {
        const student = req.student;
        if (!student) {
          res.status(401).json({ error: 'Student login required.' });
          return;
        }
        const sessionId = String(req.params.sessionId || '').trim();
        const session = liveAttendanceSessions.get(sessionId);
        if (!session) {
          res.status(404).json({ error: 'Live attendance session not active.' });
          return;
        }
        if (session.ownerUid !== null && session.ownerUid !== student.uid) {
          res.status(403).json({ error: 'Access denied to this attendance session.' });
          return;
        }
        if (session.ownerUid === null) {
          session.ownerUid = student.uid;
        }

        const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
        if (typeof sanitizedBody.isOpen === 'boolean') {
          session.isOpen = sanitizedBody.isOpen;
        }
        session.updatedAtMs = Date.now();
        persistLiveAttendanceSessions();

        res.json({
          ok: true,
          sessionId: session.sessionId,
          isOpen: session.isOpen,
          qrToken: session.qrToken,
          qrVersion: session.qrVersion,
          records: session.records,
        });
      } catch (err: unknown) {
        res.status(400).json({
          error: err instanceof Error ? err.message : 'Unable to update session settings.',
        });
      }
    }
  );

  app.delete(
    '/api/attendance/sessions/:sessionId',
    requireStudentAuth,
    requireAttendanceAdmin,
    (req: AuthenticatedRequest, res: Response) => {
      const student = req.student;
      if (!student) {
        res.status(401).json({ error: 'Student login required.' });
        return;
      }
      const sessionId = String(req.params.sessionId || '').trim();
      const session = liveAttendanceSessions.get(sessionId);
      if (session && session.ownerUid !== null && session.ownerUid !== student.uid) {
        res.status(403).json({ error: 'Access denied to this attendance session.' });
        return;
      }
      const deleted = liveAttendanceSessions.delete(sessionId);
      if (deleted) {
        persistLiveAttendanceSessions();
      }
      res.json({ ok: true });
    }
  );

  // Public check-in metadata lookup: works with a specific ?session=... OR a general ?attendance=1 QR code
  app.get('/api/attendance/check-in/verify', (req: Request, res: Response) => {
    const sessionId = typeof req.query.session === 'string' ? req.query.session.trim() : '';
    const fallbackCode =
      typeof req.query.code === 'string' ? req.query.code.trim().slice(0, 30) : '';
    const fallbackTitle =
      typeof req.query.title === 'string' ? req.query.title.trim().slice(0, 160) : '';
    const fallbackVenue =
      typeof req.query.venue === 'string' ? req.query.venue.trim().slice(0, 120) : '';
    const fallbackLecturer =
      typeof req.query.lecturer === 'string' ? req.query.lecturer.trim().slice(0, 120) : '';
    const qrToken = typeof req.query.t === 'string' ? req.query.t.trim() : '';
    const clientIp = getClientIp(req);

    if (sessionId) {
      if (!/^[a-zA-Z0-9_-]{3,120}$/.test(sessionId)) {
        res.status(400).json({ error: 'Invalid attendance QR link.' });
        return;
      }

      let session = liveAttendanceSessions.get(sessionId);
      if (!session) {
        if (!fallbackCode && !fallbackTitle) {
          res.status(404).json({
            error: 'This attendance session is not currently active.',
          });
          return;
        }
        const nowMs = Date.now();
        session = {
          sessionId,
          ownerUid: null,
          courseCode: fallbackCode || 'CLASS',
          courseTitle: fallbackTitle || 'Class Attendance',
          venue: fallbackVenue || 'Lecture Hall',
          lecturerName: fallbackLecturer || 'Course Lecturer',
          rotationSeconds: 0,
          isOpen: true,
          qrToken:
            qrToken && /^[A-Za-z0-9_-]{6,32}$/.test(qrToken)
              ? qrToken
              : generateAttendanceQrToken(),
          qrVersion: 1,
          createdAtMs: nowMs,
          updatedAtMs: nowMs,
          records: [],
          seenMatrics: new Set<string>(),
          seenIpHashes: new Set<string>(),
        };
        liveAttendanceSessions.set(sessionId, session);
        persistLiveAttendanceSessions();
      }

      if (!session.isOpen) {
        res.status(403).json({
          error: 'Attendance check-in is currently paused or closed by the lecturer.',
        });
        return;
      }

      if (!qrToken || !timingSafeTokenEqual(qrToken, session.qrToken)) {
        res.status(403).json({
          error:
            'This QR code has already been updated after the last check-in. Please scan the new QR code on screen.',
          qrRotated: true,
        });
        return;
      }

      const ipHash = hashAttendanceIp(session.sessionId, clientIp);
      res.json({
        ok: true,
        mode: 'session',
        session: {
          sessionId: session.sessionId,
          courseCode: session.courseCode,
          courseTitle: session.courseTitle,
          venue: session.venue,
          lecturerName: session.lecturerName,
          isOpen: session.isOpen,
          alreadySubmittedFromIp: session.seenIpHashes.has(ipHash),
        },
      });
      return;
    }

    // Universal general QR mode (?attendance=1 with no session parameter)
    const activeSessions = Array.from(liveAttendanceSessions.values())
      .filter((s) => s.isOpen && !s.sessionId.startsWith('general_'))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs)
      .slice(0, 20)
      .map((s) => ({
        sessionId: s.sessionId,
        courseCode: s.courseCode,
        courseTitle: s.courseTitle,
        venue: s.venue,
        lecturerName: s.lecturerName,
        isOpen: s.isOpen,
        alreadySubmittedFromIp: s.seenIpHashes.has(hashAttendanceIp(s.sessionId, clientIp)),
      }));

    res.json({
      ok: true,
      mode: 'general',
      activeSessions,
    });
  });

  app.post('/api/attendance/check-in', (req: Request, res: Response) => {
    try {
      const clientIp = getClientIp(req);
      const checkInBurstRetry = checkWindowedActionLimit(`att-checkin:ip:${clientIp}`, 15);
      if (checkInBurstRetry > 0) {
        res.setHeader('Retry-After', String(checkInBurstRetry));
        res.status(429).json({
          error: `Too many attendance submissions from this network. Please wait ${checkInBurstRetry}s.`,
          retryAfterSeconds: checkInBurstRetry,
        });
        return;
      }

      const sanitizedBody = sanitizePayload(req.body) as Record<string, unknown>;
      const honeypot = assertScalarString(sanitizedBody.website, 'website', 200);
      if (honeypot.trim().length > 0) {
        res.status(400).json({ error: 'Unable to submit attendance.' });
        return;
      }

      const rawSessionId = assertScalarString(sanitizedBody.sessionId, 'sessionId', 120);
      const qrToken = assertScalarString(sanitizedBody.qrToken, 'qrToken', 64);
      const fallbackCourseCode = assertScalarString(sanitizedBody.courseCode, 'courseCode', 30);
      const fallbackCourseTitle = assertScalarString(sanitizedBody.courseTitle, 'courseTitle', 160);
      const fallbackVenue = assertScalarString(sanitizedBody.venue, 'venue', 120);
      const fallbackLecturer = assertScalarString(sanitizedBody.lecturerName, 'lecturerName', 120);

      const attendeeName = assertScalarString(sanitizedBody.attendeeName, 'attendeeName', 120);
      const matricNumber = assertScalarString(sanitizedBody.matricNumber, 'matricNumber', 40);
      const department = assertScalarString(sanitizedBody.department, 'department', 120);
      const level = assertScalarString(sanitizedBody.level, 'level', 40);
      const email = assertScalarString(sanitizedBody.email, 'email', 254);

      assertNoInjectionPayload(rawSessionId, 'sessionId');
      assertNoInjectionPayload(attendeeName, 'attendeeName');
      assertNoInjectionPayload(matricNumber, 'matricNumber');
      assertNoInjectionPayload(department, 'department');
      assertNoInjectionPayload(email, 'email');

      if (attendeeName.length < 2) {
        res.status(400).json({ error: 'Please enter your full name.' });
        return;
      }
      if (matricNumber.length < 3) {
        res.status(400).json({ error: 'Please enter a valid registration / matric number.' });
        return;
      }
      if (department.length < 2) {
        res.status(400).json({ error: 'Please enter your department.' });
        return;
      }
      if (level.length < 2) {
        res.status(400).json({ error: 'Please select your academic level.' });
        return;
      }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400).json({ error: 'Please enter a valid email address or leave it blank.' });
        return;
      }
      if (!rawSessionId || !/^[a-zA-Z0-9_-]{3,120}$/.test(rawSessionId)) {
        res.status(400).json({
          error: 'Please select an active class attendance session.',
        });
        return;
      }

      const nowMs = Date.now();
      let session = liveAttendanceSessions.get(rawSessionId);
      if (!session) {
        if (!fallbackCourseCode && !fallbackCourseTitle) {
          res.status(404).json({
            error:
              'This class attendance session is no longer active. Please ask the lecturer or admin to open it.',
          });
          return;
        }
        const fallbackRetry = checkWindowedActionLimit(`att-fallback:ip:${clientIp}`, 3);
        if (fallbackRetry > 0 || liveAttendanceSessions.size >= 500) {
          res.status(429).json({
            error: 'Too many unrecognized attendance sessions requested. Please scan the latest QR code from your lecturer.',
          });
          return;
        }
        session = {
          sessionId: rawSessionId,
          ownerUid: null,
          courseCode: (fallbackCourseCode || 'CLASS').toUpperCase(),
          courseTitle: fallbackCourseTitle || 'Class Attendance',
          venue: fallbackVenue || 'Lecture Hall',
          lecturerName: fallbackLecturer || 'Course Lecturer',
          rotationSeconds: 0,
          isOpen: true,
          qrToken:
            qrToken && /^[A-Za-z0-9_-]{6,32}$/.test(qrToken)
              ? qrToken
              : generateAttendanceQrToken(),
          qrVersion: 1,
          createdAtMs: nowMs,
          updatedAtMs: nowMs,
          records: [],
          seenMatrics: new Set<string>(),
          seenIpHashes: new Set<string>(),
        };
        liveAttendanceSessions.set(rawSessionId, session);
      }

      if (!session.isOpen) {
        res.status(403).json({
          error: 'Attendance check-in is currently paused or closed by the lecturer.',
        });
        return;
      }

      if (!qrToken || !timingSafeTokenEqual(qrToken, session.qrToken)) {
        res.status(403).json({
          error:
            'This QR code has changed after another check-in. Please scan the new QR code on screen.',
          qrRotated: true,
        });
        return;
      }

      const ipHash = hashAttendanceIp(session.sessionId, clientIp);
      if (session.seenIpHashes.has(ipHash)) {
        res.status(409).json({
          error:
            'Only one attendance submission is allowed from one IP address for this class session.',
        });
        return;
      }

      const matricKey = normalizeMatricKey(matricNumber);
      if (session.seenMatrics.has(matricKey)) {
        res.status(409).json({
          error: `Attendance has already been recorded for registration number ${matricNumber.toUpperCase()} in this session.`,
        });
        return;
      }

      const record: LiveAttendanceRecord = {
        id: buildAttendanceRecordId(matricKey),
        sessionId: session.sessionId,
        attendeeName,
        matricNumber: matricNumber.toUpperCase(),
        department,
        level,
        email,
        checkedInAtMs: nowMs,
      };

      session.seenIpHashes.add(ipHash);
      session.seenMatrics.add(matricKey);
      session.records.unshift(record);
      // Automatically rotate QR code after every successful check-in
      session.qrToken = generateAttendanceQrToken();
      session.qrVersion = (session.qrVersion || 1) + 1;
      session.updatedAtMs = nowMs;
      persistLiveAttendanceSessions();

      res.json({
        ok: true,
        record,
        session: {
          courseCode: session.courseCode,
          courseTitle: session.courseTitle,
          venue: session.venue,
          lecturerName: session.lecturerName,
        },
      });
    } catch (err: unknown) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to submit attendance check-in.',
      });
    }
  });

  app.get('/api/app/download-info', (_req: Request, res: Response) => {
    const envApkUrl = (process.env.ANDROID_APK_URL || '').trim();
    if (envApkUrl && /^https:\/\/\S+$/i.test(envApkUrl)) {
      res.json({
        apkAvailable: true,
        apkUrl: envApkUrl,
        apkSizeBytes: null,
      });
      return;
    }

    const candidatePaths = [
      path.resolve(__dirname, 'public', 'downloads', 'mouau-scholara.apk'),
      path.resolve(__dirname, 'dist', 'downloads', 'mouau-scholara.apk'),
    ];
    for (const apkPath of candidatePaths) {
      try {
        const stats = fs.statSync(apkPath);
        if (stats.isFile() && stats.size > 0) {
          res.json({
            apkAvailable: true,
            apkUrl: '/downloads/mouau-scholara.apk',
            apkSizeBytes: stats.size,
          });
          return;
        }
      } catch {
        // Not present; fall through
      }
    }

    res.json({
      apkAvailable: false,
      apkUrl: null,
      apkSizeBytes: null,
    });
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        watch: null,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.webmanifest')) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
          } else if (path.basename(filePath) === 'sw.js') {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.setHeader('Service-Worker-Allowed', '/');
          } else if (filePath.endsWith('.apk')) {
            res.setHeader('Content-Type', 'application/vnd.android.package-archive');
            res.setHeader('Content-Disposition', 'attachment; filename="MOUAU-Scholara.apk"');
          }
        },
      })
    );
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`MOUAU Scholara server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
