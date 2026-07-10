import { z } from 'zod';

/**
 * Deal Stage Enum
 * Matches the public.deal_stage enum in the database.
 */
export const dealStageSchema = z.enum([
  'lead',
  'quote',
  'deposit',
  'contract',
  'sea_trial',
  'pdi',
  'delivery',
]);

/**
 * Deal Schema
 * As defined in the Brokerage OS Blueprint.
 */
export const dealSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  contact_id: z.string().uuid(),
  inventory_id: z.string().uuid(),
  stage: dealStageSchema,
  value_cents: z.number().int().nonnegative(),
  created_at: z.string().datetime(),
});

export const insertDealSchema = dealSchema.omit({
  id: true,
  created_at: true,
});

export const updateDealSchema = dealSchema
  .partial()
  .required({ id: true });

export type DealStage = z.infer<typeof dealStageSchema>;
export type Deal = z.infer<typeof dealSchema>;
export type InsertDeal = z.infer<typeof insertDealSchema>;
export type UpdateDeal = z.infer<typeof updateDealSchema>;
