import { Resource } from '@repo/db';
import { CreateResourceSchema } from '../schemas/resource.schema';
import { z } from 'zod';

export type ResourceType = Resource;

export type CreateResourceInput = z.infer<typeof CreateResourceSchema>;
