import { z } from 'zod'

/**
 * Deal Status Enum
 * Matches the public.deal_status enum in the database.
 */
export const dealStatusSchema = z.enum([
  'lead',
  'quote',
  'deposit',
  'contract',
  'sea_trial',
  'pdi',
  'delivery',
  'archived',
])

/**
 * Deal Schema
 * Sales pipeline for marine vessels.
 */
export const dealSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  boat_id: z.string().uuid().nullable(),
  buyer_contact_id: z.string().uuid().nullable(),
  broker_id: z.string().uuid().nullable(),
  status: dealStatusSchema,
  price_cents: z.number().int().nonnegative().nullable(),
  notes: z.string().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  archived_at: z.string().datetime().nullable(),
})

export const insertDealSchema = dealSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  archived_at: true,
})

export const updateDealSchema = dealSchema
  .partial()
  .required({ id: true })

export type DealStatus = z.infer<typeof dealStatusSchema>
export type Deal = z.infer<typeof dealSchema>
export type InsertDeal = z.infer<typeof insertDealSchema>
export type UpdateDeal = z.infer<typeof updateDealSchema>
