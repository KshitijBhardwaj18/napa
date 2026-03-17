import { z } from 'zod';
import { AuthenticationMethodEnum } from '../../enums';

export const AdminUpdateUserDetailsSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email('Invalid email address'),
  phoneNumber: z.string().optional(),
});

export const AdminUpdateSecuritySchema = z.object({
  twoFactorMethod: z.nativeEnum(AuthenticationMethodEnum),
});

export const AdminUpdatePreferencesSchema = z.object({
  emailNotifications: z.boolean().optional(),
  textNotifications: z.boolean().optional(),
  financialAlertNotifications: z.boolean().optional(),
  monthlyReportNotifications: z.boolean().optional(),
  permissionChangeNotifications: z.boolean().optional(),
});
