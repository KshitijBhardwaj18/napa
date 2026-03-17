import { z } from 'zod';

export const CreateAdminSchema = z.object({
  email: z
    .string()
    .email('Invalid email address')
    .regex(/^[^@]+@(napamoney\.ai|heizen\.(tech|work))$/i, 'Email must be from napamoney or heizen domains'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
});
