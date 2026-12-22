const COMMON_PASSWORDS = new Set([
  'password',
  'password1',
  'password123',
  'password1234',
  'passw0rd',
  'p@ssword',
  'p@ssw0rd',
  '123456',
  '1234567',
  '12345678',
  '123456789',
  '1234567890',
  '0123456789',
  'qwerty',
  'qwerty123',
  'qwertyuiop',
  'letmein',
  'welcome',
  'welcome123',
  'iloveyou',
  'admin',
  'admin123',
  'admin1234',
  'administrator',
  'football',
  'baseball',
  'superman',
  'master',
  'sunshine',
  'princess',
  'dragon',
  'monkey',
  'shadow',
  'abc123',
  'abcd1234',
  '111111',
  '000000',
  '123123',
  'mouau',
  'mouau123',
  'mouau1234',
  'mouau2024',
  'mouau2025',
  'mouau2026',
  'umudike',
  'scholara',
  'student',
  'student123',
  'courserep',
  'courserep123',
  'nigeria',
  'nigeria123',
  'changeit',
  'changeme',
  'trustno1',
]);

const WEAK_SUBSTRINGS = [
  'password',
  'qwerty',
  '123456',
  '654321',
  'abcdef',
  'mouau123',
  'admin123',
  'courserep',
];

export interface PasswordEvaluation {
  valid: boolean;
  error: string | null;
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Weak' | 'Fair' | 'Good' | 'Strong';
  checks: {
    minLength: boolean;
    hasMixedClasses: boolean;
    notCommon: boolean;
  };
}

export function evaluatePasswordStrength(
  password: string,
  email = ''
): PasswordEvaluation {
  const raw = password || '';
  const lower = raw.toLowerCase();
  const minLength = raw.length >= 10;

  const hasLower = /[a-z]/.test(raw);
  const hasUpper = /[A-Z]/.test(raw);
  const hasDigit = /\d/.test(raw);
  const hasSymbol = /[^a-zA-Z0-9]/.test(raw);
  const classCount = [hasLower, hasUpper, hasDigit, hasSymbol].filter(Boolean).length;
  const hasMixedClasses = classCount >= 3;

  const emailLocal = (email.split('@')[0] || '').trim().toLowerCase();
  const matchesEmail = emailLocal.length >= 4 && lower.includes(emailLocal);
  const hasRepeatedRun = /(.)\1{4,}/.test(raw);
  const matchesCommon =
    COMMON_PASSWORDS.has(lower) ||
    COMMON_PASSWORDS.has(lower.replace(/[!@#$%^&*._-]+$/g, '')) ||
    WEAK_SUBSTRINGS.some((s) => lower.includes(s));

  const notCommon = !matchesCommon && !matchesEmail && !hasRepeatedRun;

  let scorePoints = 0;
  if (raw.length >= 10) scorePoints += 1;
  if (raw.length >= 14) scorePoints += 1;
  if (classCount >= 3) scorePoints += 1;
  if (notCommon && classCount >= 2) scorePoints += 1;

  const score = Math.min(4, Math.max(0, scorePoints)) as 0 | 1 | 2 | 3 | 4;
  const label: PasswordEvaluation['label'] =
    score >= 4 ? 'Strong' : score === 3 ? 'Good' : score === 2 ? 'Fair' : 'Weak';

  let error: string | null = null;
  if (!minLength) {
    error = 'Use at least 10 characters to protect your account against guessing attacks.';
  } else if (!hasMixedClasses) {
    error = 'Include at least 3 of: uppercase letters, lowercase letters, numbers, or symbols.';
  } else if (matchesEmail) {
    error = 'Do not include your email address name inside your password.';
  } else if (hasRepeatedRun) {
    error = 'Avoid repeating the same character 5 or more times in a row.';
  } else if (matchesCommon) {
    error = 'That password is too easy to guess. Please choose a more unique combination.';
  }

  return {
    valid: minLength && hasMixedClasses && notCommon,
    error,
    score,
    label,
    checks: {
      minLength,
      hasMixedClasses,
      notCommon,
    },
  };
}
