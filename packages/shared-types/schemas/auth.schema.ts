import { isValidPhoneNumber } from 'react-phone-number-input';
import { z } from 'zod';

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const OTPSchema = z.object({
  otp: z
    .string()
    .min(6, 'OTP should be 6 digits')
    .max(6, 'OTP should be 6 digits')
    .regex(/^\d+$/, 'OTP must be numbers only'),
});

export const RegisterEmailSchema = z.object({
  email: z.string().email('Invalid email address'),
  agreeToTerms: z.boolean().refine((val) => val === true, {
    message: 'You must agree to the Terms & Conditions and Privacy Policy',
  }),
});

export const RegisterVerifySchema = z.object({
  otp: z
    .string()
    .min(6, 'OTP should be 6 digits')
    .max(6, 'OTP should be 6 digits')
    .regex(/^\d+$/, 'OTP must be numbers only'),
});

export const RegisterPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/(?=.*[a-z])/, 'Password must contain at least one lowercase letter')
      .regex(/(?=.*[A-Z])/, 'Password must contain at least one uppercase letter')
      .regex(/(?=.*\d)/, 'Password must contain at least one number')
      .regex(/(?=.*[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`])/, 'Password must contain at least one special character'),
    confirmPassword: z.string().min(8, 'Password must be at least 8 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const RegisterProfileSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(50, 'First name must be less than 50 characters'),
  lastName: z.string().min(1, 'Last name is required').max(50, 'Last name must be less than 50 characters'),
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
});

export const RegisterTextMFASchema = z.object({
  code: z
    .string()
    .min(6, 'Code should be 6 digits')
    .max(6, 'Code should be 6 digits')
    .regex(/^\d+$/, 'Code must be numbers only'),
});

export const ResetPasswordEmailSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const ResetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/(?=.*[a-z])/, 'Password must contain at least one lowercase letter')
      .regex(/(?=.*[A-Z])/, 'Password must contain at least one uppercase letter')
      .regex(/(?=.*\d)/, 'Password must contain at least one number')
      .regex(/(?=.*[@$!%*?&#^()_+=\-[\]{}|\\:;"'<>,.?/~`])/, 'Password must contain at least one special character'),
    confirmPassword: z.string().min(8, 'Password must be at least 8 characters'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
