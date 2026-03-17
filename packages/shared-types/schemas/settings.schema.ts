import { z } from 'zod';
import { AuthenticationMethodEnum } from '../enums';

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/(?=.*[a-z])/, 'Password must contain at least one lowercase letter')
      .regex(/(?=.*[A-Z])/, 'Password must contain at least one uppercase letter')
      .regex(/(?=.*\d)/, 'Password must contain at least one number')
      .regex(/(?=.*[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`])/, 'Password must contain at least one special character'),
    confirmPassword: z.string().min(8, 'Password must be at least 8 characters'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from current password',
    path: ['newPassword'],
  });

export const Verify2FAActivationSchema = z.object({
  otp: z.string().length(6, 'OTP must be exactly 6 digits'),
  method: z.nativeEnum(AuthenticationMethodEnum),
});

export const ValidatePasswordSchema = z.object({
  password: z.string().min(1, 'Password is required'),
});

export const VerifyUserDeletionOTPSchema = z.object({
  otp: z.string().length(6, 'OTP must be exactly 6 digits').regex(/^\d+$/, 'OTP must be numbers only'),
  reason: z.string().max(500, 'Reason must be 500 characters or less').optional(),
  token: z.string().min(1, 'Token is required'),
});
