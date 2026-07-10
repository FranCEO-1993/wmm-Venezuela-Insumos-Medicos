import { z } from 'zod';

export const UserRole = z.enum(['owner', 'admin', 'broker', 'viewer']);

export const UserSchema = z.object({
  id: z.string().uuid(), // References auth.users.id
  brokerage_id: z.string().uuid(),
  role: UserRole,
  // Other user-specific fields can be added here
});

export type User = z.infer<typeof UserSchema>;
export type UserRole = z.infer<typeof UserRole>;
