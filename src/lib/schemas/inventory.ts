import { z } from 'zod';

/**
 * Inventory Status Enum
 * Matches the CHECK constraint on the inventory table.
 */
export const inventoryStatusSchema = z.enum([
  'available',
  'under_contract',
  'sold',
]);

/**
 * Inventory Item Schema
 * Represents a boat in the brokerage's inventory.
 */
export const inventorySchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  make: z.string().min(1, 'Make is required'),
  model: z.string().min(1, 'Model is required'),
  year: z.number().int().min(1900),
  length_ft: z.number().int().positive(),
  price_cents: z.number().int().nonnegative(),
  status: inventoryStatusSchema,
  photos: z.array(z.string().url()).optional().default([]),
  specs: z.record(z.string(), z.any()).optional().default({}),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  archived_at: z.string().datetime().nullable(),
});

export const insertInventorySchema = inventorySchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  archived_at: true,
});

export const updateInventorySchema = inventorySchema.partial().required({ id: true });

export type InventoryStatus = z.infer<typeof inventoryStatusSchema>;
export type Inventory = z.infer<typeof inventorySchema>;
export type InsertInventory = z.infer<typeof insertInventorySchema>;
export type UpdateInventory = z.infer<typeof updateInventorySchema>;
