import { z } from 'zod'

/**
 * Contact Schema
 * Contact information for clients, leads, etc.
 */
export const contactSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  notes: z.string().nullable(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  archived_at: z.string().datetime().nullable(),
})

export const insertContactSchema = contactSchema.omit({
  id: true,
  created_at: true,
  updated_at: true,
  archived_at: true,
})

export const updateContactSchema = contactSchema
  .partial()
  .required({ id: true })

export type Contact = z.infer<typeof contactSchema>
export type InsertContact = z.infer<typeof insertContactSchema>
export type UpdateContact = z.infer<typeof updateContactSchema>
