import { z } from 'zod';

export const brokerageSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Brokerage name is required.'),
  created_at: z.string().datetime(),
});

export type Brokerage = z.infer<typeof brokerageSchema>;
