import { z } from 'zod';

export const BrokerageSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1, 'Brokerage name is required.'),
  created_at: z.string().datetime(),
});

export type Brokerage = z.infer<typeof BrokerageSchema>;
