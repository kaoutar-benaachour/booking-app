import { z } from "zod";
import { idSchema } from "../../lib/params.js";

export const slotsQuerySchema = z.object({
  date: z.iso
    .date({ error: "Date attendue au format AAAA-MM-JJ" })
    .transform((value) => Temporal.PlainDate.from(value)),
  serviceId: idSchema,
});
