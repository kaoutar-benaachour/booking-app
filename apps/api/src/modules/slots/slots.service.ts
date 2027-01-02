import { prisma } from "../../lib/prisma.js";
import { generateSlots } from "./generate-slots.js";

export async function listSlots(providerId: number, serviceId: number, date: Temporal.PlainDate) {
  const [provider, service] = await Promise.all([
    prisma.provider.findUniqueOrThrow({
      where: { id: providerId },
      select: {
        timeZone: true,
        availabilities: {
          where: { dayOfWeek: date.dayOfWeek },
          select: { dayOfWeek: true, startMinutes: true, endMinutes: true },
        },
      },
    }),
    prisma.service.findUniqueOrThrow({
      where: { id: serviceId },
      select: { durationMinutes: true },
    }),
  ]);

  // les rendez-vous confirmés qui touchent ce jour (de minuit à minuit, heure du médecin)
  const dayStart = date.toZonedDateTime(provider.timeZone).toInstant();
  const dayEnd = date.add({ days: 1 }).toZonedDateTime(provider.timeZone).toInstant();
  const appointments = await prisma.appointment.findMany({
    where: {
      providerId,
      status: "CONFIRMED",
      startsAt: { lt: new Date(dayEnd.epochMilliseconds) },
      endsAt: { gt: new Date(dayStart.epochMilliseconds) },
    },
    select: { startsAt: true, endsAt: true },
  });

  return generateSlots({
    date,
    timeZone: provider.timeZone,
    durationMinutes: service.durationMinutes,
    availabilities: provider.availabilities,
    now: Temporal.Now.instant(),
    booked: appointments.map((a) => ({
      startsAt: Temporal.Instant.fromEpochMilliseconds(a.startsAt.getTime()),
      endsAt: Temporal.Instant.fromEpochMilliseconds(a.endsAt.getTime()),
    })),
  });
}
