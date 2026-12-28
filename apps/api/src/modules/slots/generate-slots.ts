type Availability = { dayOfWeek: number; startMinutes: number; endMinutes: number };

export type GenerateSlotsInput = {
  date: Temporal.PlainDate;
  timeZone: string;
  durationMinutes: number;
  availabilities: Availability[];
  now: Temporal.Instant;
};

export function generateSlots(input: GenerateSlotsInput): string[] {
  const { date, timeZone, durationMinutes, availabilities, now } = input;
  const slots: Temporal.ZonedDateTime[] = [];

  for (const availability of availabilities) {
    if (availability.dayOfWeek !== date.dayOfWeek) continue;

    for (
      let minutes = availability.startMinutes;
      minutes + durationMinutes <= availability.endMinutes;
      minutes += durationMinutes
    ) {
      const time = new Temporal.PlainTime(Math.floor(minutes / 60), minutes % 60);
      const slot = date.toZonedDateTime({ timeZone, plainTime: time });

      if (!slot.toPlainTime().equals(time)) continue;
      if (Temporal.Instant.compare(slot.toInstant(), now) <= 0) continue;

      slots.push(slot);
    }
  }

  return slots
    .sort((a, b) => Temporal.ZonedDateTime.compare(a, b))
    .map((slot) => slot.toString({ timeZoneName: "never" }));
}
