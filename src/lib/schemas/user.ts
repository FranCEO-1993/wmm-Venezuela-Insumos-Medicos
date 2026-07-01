import { z } from 'zod'

/**
 * User Role Enum
 * Defines the permission levels within a brokerage.
 */
export const userRoleSchema = z.enum(['owner', 'admin', 'broker', 'viewer'])

/**
 * User Schema
 * Represents a user within a brokerage.
 * The id corresponds to the Clerk user_id (auth.uid()).
 */
export const userSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  email: z.string().email(),
  role: userRoleSchema,
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
})

export const insertUserSchema = userSchema.omit({
  created_at: true,
  updated_at: true,
})

export const updateUserSchema = userSchema.partial().required({ id: true })

export type UserRole = z.infer<typeof userRoleSchema>
export type User = z.infer<typeof userSchema>
export type InsertUser = z.infer<typeof insertUserSchema>
export type UpdateUser = z.infer<typeof updateUserSchema>
