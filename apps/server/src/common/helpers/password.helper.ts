import { PasswordStrength } from '@repo/db';

export const calculatePasswordStrength = (password: string): PasswordStrength => {
  if (!password) {
    return PasswordStrength.WEAK;
  }

  let score = 0;

  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`]/.test(password);

  if (hasMinLength) score += 15;
  if (hasLower) score += 15;
  if (hasUpper) score += 15;
  if (hasNumber) score += 15;
  if (hasSpecial) score += 15;

  if (password.length >= 12) score += 15;
  if (!/(.)\1{2,}/.test(password)) score += 10;

  score = Math.min(score, 100);

  if (score < 50) return PasswordStrength.WEAK;
  if (score < 90) return PasswordStrength.MEDIUM;
  return PasswordStrength.STRONG;
};
