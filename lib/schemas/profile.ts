import { z } from 'zod';

export const ProfileRoleSchema = z.enum(['doctor', 'angel']);
export const VerificationStatusSchema = z.enum(['pending', 'verified', 'rejected']);

export const ProfileSchema = z.object({
  id: z.string().uuid(),
  updated_at: z.string().datetime().optional().nullable(),
  full_name: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  role: ProfileRoleSchema.optional().nullable(),
  verification_status: VerificationStatusSchema.optional().nullable().default('pending'),
});

export type Profile = z.infer<typeof ProfileSchema>;
export type ProfileRole = z.infer<typeof ProfileRoleSchema>;
export type VerificationStatus = z.infer<typeof VerificationStatusSchema>;
