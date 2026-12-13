const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return "Email is required.";
  if (!EMAIL_RE.test(value.trim())) return "Enter a valid email address.";
  return undefined;
}

export type PasswordRule = { id: string; label: string; test: (pw: string) => boolean };

export const PASSWORD_RULES: PasswordRule[] = [
  { id: "length", label: "At least 8 characters", test: (pw) => pw.length >= 8 },
  { id: "case", label: "Uppercase & lowercase", test: (pw) => /[a-z]/.test(pw) && /[A-Z]/.test(pw) },
  { id: "mixed", label: "Numbers & symbols", test: (pw) => /\d/.test(pw) && /[^A-Za-z0-9]/.test(pw) },
];

export type PasswordStrength = {
  /** 0 (empty) to 4 (strong). */
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  /** Rough entropy estimate in bits. */
  entropy: number;
};

export function getPasswordStrength(pw: string): PasswordStrength {
  if (!pw) return { score: 0, label: "", entropy: 0 };

  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 33;
  const entropy = Math.round(pw.length * Math.log2(Math.max(pool, 1)));

  const passed = PASSWORD_RULES.filter((r) => r.test(pw)).length;
  const score = (entropy >= 80 && passed === 3 ? 4 : entropy >= 60 && passed >= 2 ? 3 : entropy >= 36 ? 2 : 1) as PasswordStrength["score"];
  const label = ["", "Weak", "Fair", "Good", "Strong master credential"][score];
  return { score, label, entropy };
}

export function isPasswordValid(pw: string): boolean {
  return PASSWORD_RULES.every((r) => r.test(pw));
}
