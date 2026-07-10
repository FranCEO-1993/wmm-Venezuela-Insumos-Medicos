import { z } from 'zod';

export const ContactSchema = z.object({
  id: z.string().uuid(),
  brokerage_id: z.string().uuid(),
  first_name: z.string().nullable(),
  last_name: z.string().nullable(),
  email: z.string().email().nullable(),
  phone: z.string().nullable(),
  created_at: z.string().datetime(),
});

export type Contact = z.infer<typeof ContactSchema>;
