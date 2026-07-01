import { z } from 'zod'

/**
 * Brokerage Schema
 * The top-level tenant entity in the multi-tenant architecture.
 */
export const brokerageSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Brokerage name is required').max(255),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
})

export const insertBrokerageSchema = brokerageSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
})

export const updateBrokerageSchema = brokerageSchema.partial().required({ id: true })

export type Brokerage = z.infer<typeof brokerageSchema>
export type InsertBrokerage = z.infer<typeof insertBrokerageSchema>
export type UpdateBrokerage = z.infer<typeof updateBrokerageSchema>
