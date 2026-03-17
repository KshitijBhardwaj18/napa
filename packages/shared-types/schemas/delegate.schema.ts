import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const DelegateInvitationSchema = z
  .object({
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    email: z.string().email('Invalid email address'),
    confirmEmail: z.string().email('Invalid email address'),
    phoneNumber: z
      .string()
      .min(1, 'Phone number is required')
      .refine(
        (val) => {
          if (!val) return false;
          return isValidPhoneNumber(val);
        },
        {
          message: 'Please enter a valid phone number',
        }
      ),
    relationship: z.string().min(1, 'Relationship is required'),
  })
  .refine((data) => data.email === data.confirmEmail, {
    message: 'Email addresses do not match',
    path: ['confirmEmail'],
  });

export const DelegateProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phoneNumber: z
    .string()
    .min(1, 'Phone number is required')
    .refine(
      (val) => {
        if (!val) return false;
        return isValidPhoneNumber(val);
      },
      {
        message: 'Please enter a valid phone number',
      }
    ),
  email: z.string().email('Invalid email address'),
  acceptTerms: z.boolean().refine((val) => val, {
    message: 'You must accept the terms and conditions',
  }),
});
