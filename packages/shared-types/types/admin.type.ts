import { AdminUser } from '@repo/db';
import { CreateAdminSchema } from '../schemas';
import { z } from 'zod';
import { PaginationParamsInput } from './pagination.type';

export type AdminUserType = AdminUser;

export type AdminUserListQueryInput = PaginationParamsInput & {
  search?: string;
};

export type CreateAdminInput = z.infer<typeof CreateAdminSchema>;
