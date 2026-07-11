import { z } from 'zod';

export const UserRoleSchema = z.enum(['owner', 'admin', 'broker', 'viewer']);

export const UserSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  role: UserRoleSchema,
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export type User = z.infer<typeof UserSchema>;
export type UserRole = z.infer<typeof UserRoleSchema>;
