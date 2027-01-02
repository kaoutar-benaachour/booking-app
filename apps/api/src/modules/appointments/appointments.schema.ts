import { z } from "zod";
import { idSchema } from "../../lib/params.js";

export const bookingSchema = z.object({
  providerId: idSchema,
  serviceId: idSchema,
  // un instant précis : la date, l'heure ET le décalage (+01:00 ou Z)
  startsAt: z.iso
    .datetime({
      offset: true,
      error: "Date et heure attendues, par exemple 2099-01-05T09:00:00+01:00",
    })
    .meta({ example: "2099-01-05T09:00:00+01:00" })
    .transform((value) => Temporal.Instant.from(value)),
});

export type Booking = z.infer<typeof bookingSchema>;
