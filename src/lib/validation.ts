export interface PasswordValidationResult {
  valid: boolean;
  hasMinLength: boolean;
  hasUppercase: boolean;
  error?: string;
}

export interface EmailValidationResult {
  valid: boolean;
  cleanEmail: string | null;
  error?: string;
}

/**
 * Strips formatting characters from a phone number and normalizes Uzbek numbers
 * (e.g. 901234567 or 998901234567 -> +998901234567).
 */
export function normalizePhone(raw: string): string {
  const stripped = raw.replace(/[\s\-()]/g, "").trim();
  if (/^\d{9}$/.test(stripped)) {
    return `+998${stripped}`;
  }
  if (/^998\d{9}$/.test(stripped)) {
    return `+${stripped}`;
  }
  return stripped;
}

/**
 * Validates password rules: at least 6 characters and at least 1 uppercase letter (A-Z).
 */
export function validatePassword(password: string): PasswordValidationResult {
  const hasMinLength = password.length >= 6;
  const hasUppercase = /[A-Z]/.test(password);

  if (!hasMinLength) {
    return {
      valid: false,
      hasMinLength,
      hasUppercase,
      error: "Parol kamida 6 ta belgidan iborat bo'lishi kerak",
    };
  }

  if (!hasUppercase) {
    return {
      valid: false,
      hasMinLength,
      hasUppercase,
      error: "Parol kamida 1 ta katta harf (A–Z) o'z ichiga olishi kerak",
    };
  }

  return {
    valid: true,
    hasMinLength,
    hasUppercase,
  };
}

/**
 * Validates an optional email address. Empty/whitespace inputs resolve to null.
 */
export function validateEmailOptional(email?: string | null): EmailValidationResult {
  const trimmed = (email ?? "").trim();
  if (!trimmed) {
    return { valid: true, cleanEmail: null };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmed)) {
    return {
      valid: false,
      cleanEmail: null,
      error: "Email manzili noto'g'ri formatda kiritilgan",
    };
  }

  return {
    valid: true,
    cleanEmail: trimmed.toLowerCase(),
  };
}

/**
 * Validates required TIU Hero-Study corporate email (@tiumail.uz).
 */
export function validateTiuMail(email?: string | null): EmailValidationResult {
  const trimmed = (email ?? "").trim().toLowerCase();
  if (!trimmed) {
    return {
      valid: false,
      cleanEmail: null,
      error: "Hero-Study elektron pochta manzilini (misol@tiumail.uz) kiritish majburiy",
    };
  }

  const tiuMailRegex = /^[a-z0-9._%+-]+@tiumail\.uz$/;
  if (!tiuMailRegex.test(trimmed)) {
    return {
      valid: false,
      cleanEmail: null,
      error: "Faqat Hero-Study pochta manzili (@tiumail.uz) qabul qilinadi (masalan: misol@tiumail.uz)",
    };
  }

  return {
    valid: true,
    cleanEmail: trimmed,
  };
}
