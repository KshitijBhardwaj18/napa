import { z } from 'zod';

export const CreateResourceSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  category: z.string().min(1, 'Category is required'),
  url: z.string().url('URL must be a valid URL'),
  timeToRead: z.coerce.number().int().min(0, 'Time to read must be 0 or greater'),
});
