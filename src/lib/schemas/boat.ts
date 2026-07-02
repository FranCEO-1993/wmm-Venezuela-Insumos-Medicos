import { z } from 'zod'

/**
 * Boat Status Enum
 * Matches the CHECK constraint on public.boats
 */
export const boatStatusSchema = z.enum([
  'available',
  'under_contract',
  'sold',
  'in_pdi',
])

/**
 * Boat Schema
 * Marine vessel inventory for a brokerage.
 */
export const boatSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  make: z.string().min(1, 'Make is required').max(255),
  model: z.string().min(1, 'Model is required').max(255),
  year: z
    .number()
    .int()
    .min(1900, 'Year must be 1900 or later')
    .max(2100, 'Year must be 2100 or earlier'),
  length_ft: z.number().int().positive('Length must be positive'),
  price_cents: z
    .number()
    .int()
    .nonnegative('Price cannot be negative'),
  status: boatStatusSchema,
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  archived_at: z.string().datetime().nullable(),
})

export const insertBoatSchema = boatSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  archived_at: true,
})

export const updateBoatSchema = boatSchema
  .partial()
  .required({ id: true })

export type BoatStatus = z.infer<typeof boatStatusSchema>
export type Boat = z.infer<typeof boatSchema>
export type InsertBoat = z.infer<typeof insertBoatSchema>
export type UpdateBoat = z.infer<typeof updateBoatSchema>
