import { z } from 'zod';
import {
  LoginSchema,
  OTPSchema,
  RegisterEmailSchema,
  RegisterPasswordSchema,
  RegisterProfileSchema,
  RegisterTextMFASchema,
  RegisterVerifySchema,
  ResetPasswordEmailSchema,
  ResetPasswordSchema,
} from '../schemas';
import { AuthenticationMethod } from '@repo/db';
import { DelegatePermissionLevelEnum, UserRoleEnum } from '../enums';

export interface AuthContextType {
  id: string;
  email: string;
  role: UserRoleEnum;
  delegate?: {
    inviterId: string;
    permissionLevel: DelegatePermissionLevelEnum;
  } | null;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  twoFactorEnabled: boolean;
  twoFactorMethod: AuthenticationMethod | null;
}

export type AdminAuthContextType = {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
};

export type RegisterStep = 'email' | 'verify' | 'password' | 'profile' | 'mfa';

export type LoginInput = z.infer<typeof LoginSchema>;
export type OTPInput = z.infer<typeof OTPSchema>;
export type RegisterEmailInput = z.infer<typeof RegisterEmailSchema>;
export type RegisterVerifyInput = z.infer<typeof RegisterVerifySchema>;
export type RegisterPasswordInput = z.infer<typeof RegisterPasswordSchema>;
export type RegisterProfileInput = z.infer<typeof RegisterProfileSchema>;
export type RegisterTextMFAInput = z.infer<typeof RegisterTextMFASchema>;
export type ResetPasswordEmailInput = z.infer<typeof ResetPasswordEmailSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
