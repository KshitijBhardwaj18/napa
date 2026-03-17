import { DelegateInvitationSchema, DelegateProfileSchema } from '../schemas';
import { z } from 'zod';
import { Delegate } from '@repo/db';
import { UserType } from './user.type';

export type DelegateType = Delegate & {
  inviter: UserType | null;
  user: UserType | null;
};

export type DelegateInvitationInput = z.infer<typeof DelegateInvitationSchema>;
export type DelegateProfileInput = z.infer<typeof DelegateProfileSchema>;
