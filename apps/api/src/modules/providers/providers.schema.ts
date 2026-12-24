import { z } from "zod";

export const createProviderSchema = z.object({
  userId: z.number().int().positive(),
  specialty: z.string().trim().min(2),
  bio: z.string().trim().max(1000).optional(),
});

export type CreateProviderInput = z.infer<typeof createProviderSchema>;
