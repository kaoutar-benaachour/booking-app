import { prisma } from "../../lib/prisma.js";
import { listSlots } from "../slots/slots.service.js";
import type { Booking } from "./appointments.schema.js";

export class SlotUnavailableError extends Error {}

export async function bookAppointment(
  patientId: number,
  { providerId, serviceId, startsAt }: Booking,
) {
  const [provider, service] = await Promise.all([
    prisma.provider.findUniqueOrThrow({ where: { id: providerId }, select: { timeZone: true } }),
    prisma.service.findUniqueOrThrow({
      where: { id: serviceId },
      select: { durationMinutes: true },
    }),
  ]);

  // le jour du rendez-vous, vu depuis le fuseau du médecin
  const date = startsAt.toZonedDateTimeISO(provider.timeZone).toPlainDate();
  const slots = await listSlots(providerId, serviceId, date);

  // on ne peut réserver que ce que GET /providers/:id/slots propose
  if (!slots.some((slot) => Temporal.Instant.from(slot).equals(startsAt))) {
    throw new SlotUnavailableError();
  }

  const endsAt = startsAt.add({ minutes: service.durationMinutes });

  return prisma.appointment.create({
    data: {
      patientId,
      providerId,
      serviceId,
      startsAt: new Date(startsAt.epochMilliseconds),
      endsAt: new Date(endsAt.epochMilliseconds),
    },
    select: {
      id: true,
      startsAt: true,
      endsAt: true,
      status: true,
      providerId: true,
      serviceId: true,
    },
  });
}
