export function generateCourseRepSecret(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function normalizeCourseRepCode(raw: string): string {
  return raw.replace(/[^a-fA-F0-9]/g, '').toLowerCase().slice(0, 8);
}

export function formatCourseRepCode(hex8: string): string {
  const clean = normalizeCourseRepCode(hex8).toUpperCase();
  if (clean.length === 8) {
    return `${clean.slice(0, 4)}-${clean.slice(4)}`;
  }
  return clean;
}

export function normalizeCourseRepMatric(raw: string): string {
  return raw.trim().toUpperCase().slice(0, 40);
}

export function cleanCourseRepDisplayName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 120);
}

export function normalizeCourseRepName(raw: string): string {
  return cleanCourseRepDisplayName(raw).toLowerCase();
}

export async function computeCourseRepKey(matricNumber: string): Promise<string> {
  const clean = normalizeCourseRepMatric(matricNumber);
  const encoded = new TextEncoder().encode(clean);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return hex.slice(0, 24);
}

export interface ComputedTimeBasedCode {
  rawCode: string;
  formattedCode: string;
  bucket: number;
  expiresAtMs: number;
  remainingSeconds: number;
}

export async function computeCourseRepCodeForTime(
  accessSecret: string,
  periodSeconds: number,
  nowMs = Date.now()
): Promise<ComputedTimeBasedCode> {
  const safePeriod = Math.max(60, Math.min(86400, Math.floor(periodSeconds || 300)));
  const periodMs = safePeriod * 1000;
  const bucket = Math.floor(nowMs / periodMs);
  const encoded = new TextEncoder().encode(`${accessSecret}:${bucket}`);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const rawCode = hex.slice(0, 8);
  const expiresAtMs = (bucket + 1) * periodMs;
  const remainingSeconds = Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000));
  return {
    rawCode,
    formattedCode: formatCourseRepCode(rawCode),
    bucket,
    expiresAtMs,
    remainingSeconds,
  };
}

export async function computeCourseRepCodeForMember(
  accessSecret: string,
  repKey: string,
  fullName: string,
  periodSeconds: number,
  nowMs = Date.now()
): Promise<ComputedTimeBasedCode> {
  const safePeriod = Math.max(60, Math.min(86400, Math.floor(periodSeconds || 300)));
  const periodMs = safePeriod * 1000;
  const bucket = Math.floor(nowMs / periodMs);
  const normalizedName = normalizeCourseRepName(fullName);
  const encoded = new TextEncoder().encode(
    `${accessSecret}:${repKey}:${normalizedName}:${bucket}`
  );
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  const rawCode = hex.slice(0, 8);
  const expiresAtMs = (bucket + 1) * periodMs;
  const remainingSeconds = Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000));
  return {
    rawCode,
    formattedCode: formatCourseRepCode(rawCode),
    bucket,
    expiresAtMs,
    remainingSeconds,
  };
}

export function normalizeCourseRepEmail(raw: string): string {
  return raw.trim().toLowerCase().slice(0, 254);
}

export function isValidCourseRepEmail(raw: string): boolean {
  const clean = normalizeCourseRepEmail(raw);
  return /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(clean);
}

export interface ParsedBulkCourseRepEntry {
  fullName: string;
  matricNumber: string;
  email: string;
}

export function parseBulkCourseRepLines(rawText: string): {
  entries: ParsedBulkCourseRepEntry[];
  invalidLines: number;
} {
  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const byMatric = new Map<string, ParsedBulkCourseRepEntry>();
  let invalidLines = 0;

  for (const line of lines) {
    // Support comma, tab, semicolon, or pipe delimiters
    const parts = line
      .split(/[\t,;|]+/)
      .map((p) => p.trim())
      .filter(Boolean);

    if (parts.length < 2) {
      invalidLines += 1;
      continue;
    }

    let email = '';
    const nonEmailParts: string[] = [];
    for (const part of parts) {
      if (!email && isValidCourseRepEmail(part)) {
        email = normalizeCourseRepEmail(part);
      } else {
        nonEmailParts.push(part);
      }
    }

    if (nonEmailParts.length < 2 || !email) {
      invalidLines += 1;
      continue;
    }

    // Detect which of the two fields is the matric number (typically contains digits or '/')
    const firstLooksMatric = /\d/.test(nonEmailParts[0]) && !/\s{2,}/.test(nonEmailParts[0]);
    const secondLooksMatric = /\d/.test(nonEmailParts[1]);

    const rawMatric =
      !firstLooksMatric && secondLooksMatric
        ? nonEmailParts[1]
        : firstLooksMatric && !secondLooksMatric
        ? nonEmailParts[0]
        : nonEmailParts[1];
    const rawName =
      rawMatric === nonEmailParts[0] ? nonEmailParts[1] : nonEmailParts[0];

    const fullName = cleanCourseRepDisplayName(rawName);
    const matricNumber = normalizeCourseRepMatric(rawMatric);

    if (fullName.length < 2 || matricNumber.length < 5) {
      invalidLines += 1;
      continue;
    }

    byMatric.set(matricNumber, { fullName, matricNumber, email });
  }

  return {
    entries: Array.from(byMatric.values()),
    invalidLines,
  };
}

export function formatCountdownClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
