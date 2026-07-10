import { z } from 'zod';

export const DealStage = z.enum([
  'lead',
  'quote',
  'deposit',
  'contract',
  'sea_trial',
  'pdi',
  'delivery',
]);

export const DealSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  contact_id: z.string().uuid(),
  inventory_id: z.string().uuid(),
  stage: DealStage,
  value_cents: z.number().int(),
  created_at: z.string().datetime(),
});

export type Deal = z.infer<typeof DealSchema>;
export type DealStage = z.infer<typeof DealStage>;
