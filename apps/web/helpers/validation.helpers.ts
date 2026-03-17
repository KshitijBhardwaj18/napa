import { DelegatePermissionLevelEnum, UserRoleEnum } from '@repo/shared-types/enums';
import { decodeJwt, JWTPayload } from 'jose';

export const verifyToken = async (token: string) => {
  try {
    const payload = decodeJwt(token);
    if (payload?.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }
    return payload as JWTPayload;
  } catch (error) {
    console.log(error);
    return null;
  }
};

type PasswordStrength = {
  score: number;
  label: 'Weak' | 'Medium' | 'Strong';
};

export const calculatePasswordStrength = (password: string): PasswordStrength => {
  if (!password) {
    return { score: 0, label: 'Weak' };
  }

  let score = 0;

  const hasMinLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecial = /[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`]/.test(password);

  // ✅ Zod baseline (Medium strength)
  if (hasMinLength) score += 15;
  if (hasLower) score += 15;
  if (hasUpper) score += 15;
  if (hasNumber) score += 15;
  if (hasSpecial) score += 15;

  // ✅ Extra strength beyond Zod
  if (password.length >= 12) score += 15;
  if (!/(.)\1{2,}/.test(password)) score += 10;

  score = Math.min(score, 100);

  let label: PasswordStrength['label'];

  if (score < 50) label = 'Weak';
  else if (score < 90) label = 'Medium';
  else label = 'Strong';

  return { score, label };
};

export const canUserPerformAction = ({
  acceptedPermissionLevels,
  currentPermissionLevel,
  currentRole,
}: {
  acceptedPermissionLevels?: DelegatePermissionLevelEnum[];
  currentPermissionLevel?: DelegatePermissionLevelEnum;
  currentRole?: UserRoleEnum;
}) => {
  if (!currentRole) return false;
  if (currentRole === UserRoleEnum.PRIMARY) return true;

  if (!acceptedPermissionLevels || !currentPermissionLevel) return false;
  if (acceptedPermissionLevels.includes(currentPermissionLevel)) return true;
  return false;
};

export const isNotNullOrUndefined = <T>(value: T | null | undefined): value is T => {
  return value !== null && value !== undefined;
};
