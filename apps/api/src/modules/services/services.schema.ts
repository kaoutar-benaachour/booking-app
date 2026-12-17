import { z } from "zod";

export const createServiceSchema = z.object({
  name: z.string().trim().min(2),           // texte, 2 caractères minimum
  durationMinutes: z.number().int().positive(),
  price: z.number().int().nonnegative(),    // 0 ou plus
});

// le type TypeScript est déduit des règles
export type CreateServiceInput = z.infer<typeof createServiceSchema>;