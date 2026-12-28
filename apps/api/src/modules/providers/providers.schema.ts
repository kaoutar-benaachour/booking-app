import { z } from "zod";
import { isTimeZone } from "../../lib/time.js";

export const createProviderSchema = z.object({
  userId: z.number().int().positive(),
  specialty: z.string().trim().min(2),
  bio: z.string().trim().max(1000).optional(),
  timeZone: z.string().refine(isTimeZone, "Fuseau horaire IANA attendu, par exemple Europe/Paris"),
});

export type CreateProviderInput = z.infer<typeof createProviderSchema>;
