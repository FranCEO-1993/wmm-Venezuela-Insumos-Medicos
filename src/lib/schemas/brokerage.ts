// src/lib/schemas/brokerage.ts
import { z } from 'zod';

export const brokerageSchema = z.object({
  id: z.string().uuid(),
  created_at: z.string().datetime(),
  name: z.string().min(1, 'Brokerage name is required'),
});

export type Brokerage = z.infer<typeof brokerageSchema>;
