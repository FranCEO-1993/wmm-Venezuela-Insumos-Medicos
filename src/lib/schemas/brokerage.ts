import { z } from 'zod';

/**
 * Brokerage Schema
 * Core entity for the marine brokerage OS.
 */
export const brokerageSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Brokerage name is required'),
  created_at: z.string().datetime(),
});

export const insertBrokerageSchema = brokerageSchema.omit({
  id: true,
  created_at: true,
});

export const updateBrokerageSchema = brokerageSchema.partial().required({ id: true });

export type Brokerage = z.infer<typeof brokerageSchema>;
export type InsertBrokerage = z.infer<typeof insertBrokerageSchema>;
export type UpdateBrokerage = z.infer<typeof updateBrokerageSchema>;
