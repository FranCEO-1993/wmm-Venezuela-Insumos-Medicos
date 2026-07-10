import { z } from 'zod';

export const BrokerageSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  created_at: z.string().datetime(),
});

export type Brokerage = z.infer<typeof BrokerageSchema>;
