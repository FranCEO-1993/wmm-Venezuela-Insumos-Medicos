import { z } from 'zod';

export const userRoleSchema = z.enum(['owner', 'admin', 'broker', 'viewer']);

export const userSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  role: userRoleSchema,
  // Fields from auth.users
  email: z.string().email(),
  first_name: z.string().optional(),
  last_name: z.string().optional(),
  created_at: z.string().datetime(),
});

export type User = z.infer<typeof userSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
