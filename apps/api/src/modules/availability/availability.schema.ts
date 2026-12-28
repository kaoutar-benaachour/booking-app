import { z } from "zod";
import { toMinutes } from "../../lib/time.js";

const timeSchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$|^24:00$/, "Format attendu : HH:MM")
  .transform(toMinutes);

const slotSchema = z
  .object({
    dayOfWeek: z.number().int().min(1).max(7),
    start: timeSchema,
    end: timeSchema,
  })
  .refine((slot) => slot.start < slot.end, {
    message: "La fin doit être après le début",
    path: ["end"],
  });

export type Slot = z.infer<typeof slotSchema>;

export function hasOverlap(slots: Slot[]): boolean {
  const sorted = [...slots].sort((a, b) => a.dayOfWeek - b.dayOfWeek || a.start - b.start);
  return sorted.some(
    (slot, i) =>
      i > 0 && sorted[i - 1].dayOfWeek === slot.dayOfWeek && slot.start < sorted[i - 1].end,
  );
}

export const availabilitySchema = z.object({
  slots: z
    .array(slotSchema)
    .max(50)
    .refine((slots) => !hasOverlap(slots), { message: "Deux plages se chevauchent le même jour" }),
});
