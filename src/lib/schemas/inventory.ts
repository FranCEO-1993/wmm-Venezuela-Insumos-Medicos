import { z } from 'zod';

export const InventoryStatus = z.enum(['available', 'under_contract', 'sold']);

export const InventorySchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  make: z.string(),
  model: z.string(),
  year: z.number().int(),
  length_ft: z.number(),
  price_cents: z.number().int(),
  status: InventoryStatus,
  photos: z.array(z.string().url()).nullable(),
  specs: z.record(z.any()).nullable(), // JSONB
  created_at: z.string().datetime(),
});

export type Inventory = z.infer<typeof InventorySchema>;
export type InventoryStatus = z.infer<typeof InventoryStatus>;
