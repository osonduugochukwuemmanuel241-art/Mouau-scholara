import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  ActionCodeSettings,
  Auth,
  browserLocalPersistence,
  browserPopupRedirectResolver,
  browserSessionPersistence,
  confirmPasswordReset,
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  initializeAuth,
  inMemoryPersistence,
  sendPasswordResetEmail,
  setPersistence,
  signOut,
  updateProfile,
  verifyPasswordResetCode,
} from 'firebase/auth';
import {
  doc,
  DocumentData,
  DocumentReference,
  DocumentSnapshot,
  enableNetwork,
  getDoc,
  getDocFromCache,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

function createFirestoreInstance() {
  try {
    return initializeFirestore(
      app,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
        experimentalForceLongPolling: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    try {
      return initializeFirestore(
        app,
        {
          experimentalForceLongPolling: true,
        },
        firebaseConfig.firestoreDatabaseId
      );
    } catch {
      return getFirestore(app, firebaseConfig.firestoreDatabaseId);
    }
  }
}

function createAuthInstance(): Auth {
  try {
    return initializeAuth(app, {
      persistence: [
        browserLocalPersistence,
        browserSessionPersistence,
        inMemoryPersistence,
      ],
      popupRedirectResolver: browserPopupRedirectResolver,
    });
  } catch {
    return getAuth(app);
  }
}

export function isAuthDbTimeoutError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '').toLowerCase()
      : '';
  const msg = (error instanceof Error ? error.message : String(error || '')).toLowerCase();
  return (
    msg.includes('db_timeout') ||
    (code === 'auth/internal-error' && msg.includes('timeout'))
  );
}

export async function signOutSafely(targetAuth: Auth): Promise<void> {
  try {
    await signOut(targetAuth);
  } catch (error) {
    if (!isAuthDbTimeoutError(error)) {
      throw error;
    }
    try {
      await setPersistence(targetAuth, inMemoryPersistence);
    } catch {
      // Ignore persistence switch failures during recovery
    }
    try {
      await signOut(targetAuth);
    } catch {
      // Caller resets local session state cleanly after DB timeout
    }
  }
}

export const db = createFirestoreInstance();
export const auth = createAuthInstance();
export const googleProvider = new GoogleAuthProvider();

const PROVISIONER_APP_NAME = 'courseRepProvisioner';

function getProvisionerApp(): FirebaseApp {
  const existing = getApps().find((item) => item.name === PROVISIONER_APP_NAME);
  return existing || initializeApp(firebaseConfig, PROVISIONER_APP_NAME);
}

function getProvisionerAuth(): Auth {
  const provisionerApp = getProvisionerApp();
  try {
    return initializeAuth(provisionerApp, {
      persistence: inMemoryPersistence,
    });
  } catch {
    return getAuth(provisionerApp);
  }
}

function generateEphemeralPassword(): string {
  const alphabet =
    'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*';
  const bytes = new Uint8Array(24);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('');
}

export function buildCourseRepLoginUrl(
  email?: string,
  options?: { passwordSet?: boolean; setup?: boolean }
): string {
  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:3000';
  const params = new URLSearchParams({ portal: 'courserep' });
  if (options?.passwordSet) {
    params.set('passwordSet', '1');
  }
  if (options?.setup) {
    params.set('setup', '1');
  }
  const cleanEmail = (email || '').trim().toLowerCase().slice(0, 254);
  if (cleanEmail) {
    params.set('email', cleanEmail);
  }
  return `${origin}/?${params.toString()}`;
}

export async function sendCourseRepPasswordSetupEmail(
  email: string,
  targetAuth: Auth = auth
): Promise<boolean> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 254);
  if (!cleanEmail) return false;

  if (typeof window !== 'undefined' && window.location?.origin) {
    const actionCodeSettings: ActionCodeSettings = {
      url: buildCourseRepLoginUrl(cleanEmail, { passwordSet: true }),
      handleCodeInApp: false,
    };
    try {
      await sendPasswordResetEmail(targetAuth, cleanEmail, actionCodeSettings);
      return true;
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (
        code === 'auth/unauthorized-continue-uri' ||
        code === 'auth/invalid-continue-uri'
      ) {
        await sendPasswordResetEmail(targetAuth, cleanEmail);
        return true;
      }
      throw err;
    }
  }

  await sendPasswordResetEmail(targetAuth, cleanEmail);
  return true;
}

export async function verifyCourseRepPasswordCode(oobCode: string): Promise<string> {
  return verifyPasswordResetCode(auth, oobCode.trim());
}

export async function completeCourseRepPasswordSetup(
  oobCode: string,
  newPassword: string
): Promise<void> {
  await confirmPasswordReset(auth, oobCode.trim(), newPassword);
}

export type CourseRepAuthProvisionStatus =
  | 'created_and_invited'
  | 'created_needs_link'
  | 'already_exists'
  | 'failed';

export async function provisionCourseRepAuthAccount(
  email: string,
  fullName: string
): Promise<{ status: CourseRepAuthProvisionStatus }> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 254);
  const cleanName = fullName.trim().slice(0, 120) || 'Course Rep';
  if (!cleanEmail) {
    return { status: 'failed' };
  }

  const secondaryAuth = getProvisionerAuth();
  try {
    await setPersistence(secondaryAuth, inMemoryPersistence).catch(() => {});
    const cred = await createUserWithEmailAndPassword(
      secondaryAuth,
      cleanEmail,
      generateEphemeralPassword()
    );
    await updateProfile(cred.user, { displayName: cleanName }).catch(() => {});
    try {
      await sendCourseRepPasswordSetupEmail(cleanEmail, secondaryAuth);
      return { status: 'created_and_invited' };
    } catch {
      return { status: 'created_needs_link' };
    }
  } catch (err: unknown) {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: unknown }).code || '')
        : '';
    if (code === 'auth/email-already-in-use') {
      return { status: 'already_exists' };
    }
    return { status: 'failed' };
  } finally {
    await signOutSafely(secondaryAuth).catch(() => {});
  }
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function isFirestoreOfflineError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '').toLowerCase()
      : '';
  const msg = (error instanceof Error ? error.message : String(error || '')).toLowerCase();
  if (code === 'unavailable') return true;
  return (
    msg.includes('the client is offline') ||
    msg.includes('client is offline') ||
    msg.includes('failed to get document because the client is offline') ||
    msg.includes('network-request-failed') ||
    msg.includes('could not reach cloud firestore backend')
  );
}

export async function ensureFirestoreOnline(): Promise<void> {
  try {
    await enableNetwork(db);
  } catch {
    // Ignore transient network re-enable failures
  }
}

export async function getDocWithRetry<T = DocumentData>(
  ref: DocumentReference<T>,
  retries = 2
): Promise<DocumentSnapshot<T>> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await getDoc(ref);
    } catch (error) {
      lastError = error;
      if (!isFirestoreOfflineError(error) || attempt === retries) {
        break;
      }
      await ensureFirestoreOnline();
      await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
    }
  }

  if (isFirestoreOfflineError(lastError)) {
    try {
      return await getDocFromCache(ref);
    } catch {
      // Cache miss while offline; fall through and throw original error
    }
  }

  throw lastError;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function handleFirestoreListenerError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): void {
  if (isFirestoreOfflineError(error)) {
    void ensureFirestoreOnline();
    return;
  }
  handleFirestoreError(error, operationType, path);
}

export function handleFirestoreActionError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  if (isFirestoreOfflineError(error)) {
    void ensureFirestoreOnline();
    throw new Error('Unable to connect right now. Check your internet connection and try again.');
  }
  handleFirestoreError(error, operationType, path);
}

export async function testFirestoreConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (isFirestoreOfflineError(error)) {
      await ensureFirestoreOnline();
      if (typeof navigator !== 'undefined' && navigator.onLine !== false) {
        console.warn('Firestore connection check delayed; retrying automatically.');
      }
    }
  }
}

export function sanitizeDocId(raw: string): string {
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) || 'doc';
}

export function toUserFriendlyError(err: unknown, fallback: string): string {
  if (isFirestoreOfflineError(err)) {
    return 'Unable to connect right now. Check your internet connection and try again.';
  }
  const raw = err instanceof Error ? err.message : typeof err === 'string' ? err : '';
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith('{') ||
    /firebase|firestore|permission-denied|insufficient permissions|authInfo|operationType/i.test(
      trimmed
    )
  ) {
    return fallback;
  }
  return trimmed;
}

