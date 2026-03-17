import { z } from 'zod';
import {
  ChangePasswordSchema,
  Verify2FAActivationSchema,
  ValidatePasswordSchema,
  VerifyUserDeletionOTPSchema,
} from '../schemas';

export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
export type Verify2FAActivationInput = z.infer<typeof Verify2FAActivationSchema>;

export type ValidatePasswordInput = z.infer<typeof ValidatePasswordSchema>;
export type VerifyUserDeletionOTPInput = z.infer<typeof VerifyUserDeletionOTPSchema>;
