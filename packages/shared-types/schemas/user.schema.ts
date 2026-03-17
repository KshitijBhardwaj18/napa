import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const UserProfileUpdateSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email('Invalid email address').optional(),
  phoneNumber: z.string().optional(),
  dateOfBirth: z.string().optional(),
  street: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  financialAdvisorName: z.string().optional(),
  financialAdvisorPhone: z
    .string()
    .optional()
    .refine((val) => (val ? isValidPhoneNumber(val) : true)),
  financialAdvisorEmail: z.string().email('Invalid email address').optional().or(z.literal('')),
  powerOfAttorneyName: z.string().optional(),
  powerOfAttorneyPhone: z
    .string()
    .optional()
    .refine((val) => (val ? isValidPhoneNumber(val) : true)),
  powerOfAttorneyEmail: z.string().email('Invalid email address').optional().or(z.literal('')),
});
