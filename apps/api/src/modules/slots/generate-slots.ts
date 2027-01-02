type Availability = { dayOfWeek: number; startMinutes: number; endMinutes: number };
type Booked = { startsAt: Temporal.Instant; endsAt: Temporal.Instant };

export type GenerateSlotsInput = {
  date: Temporal.PlainDate;
  timeZone: string;
  durationMinutes: number;
  availabilities: Availability[];
  now: Temporal.Instant;
  booked: Booked[];
};

export function generateSlots(input: GenerateSlotsInput): string[] {
  const { date, timeZone, durationMinutes, availabilities, now, booked } = input;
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
      if (overlapsBooked(slot, durationMinutes, booked)) continue;

      slots.push(slot);
    }
  }

  return slots
    .sort((a, b) => Temporal.ZonedDateTime.compare(a, b))
    .map((slot) => slot.toString({ timeZoneName: "never" }));
}

// deux périodes se chevauchent si chacune commence avant la fin de l'autre
function overlapsBooked(slot: Temporal.ZonedDateTime, durationMinutes: number, booked: Booked[]) {
  const start = slot.toInstant();
  const end = start.add({ minutes: durationMinutes });
  return booked.some(
    (b) =>
      Temporal.Instant.compare(start, b.endsAt) < 0 &&
      Temporal.Instant.compare(b.startsAt, end) < 0,
  );
}
