import { prisma } from "../../lib/prisma.js";
import { listSlots } from "../slots/slots.service.js";
import type { Booking } from "./appointments.schema.js";

export class SlotUnavailableError extends Error {}
export class NotCancellableError extends Error {}

// les champs renvoyés pour un rendez-vous (réservation et annulation)
const appointmentFields = {
  id: true,
  startsAt: true,
  endsAt: true,
  status: true,
  providerId: true,
  serviceId: true,
} as const;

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
    select: appointmentFields,
  });
}

export async function listPatientAppointments(patientId: number) {
  const appointments = await prisma.appointment.findMany({
    where: { patientId },
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      startsAt: true,
      endsAt: true,
      status: true,
      provider: {
        select: { id: true, specialty: true, timeZone: true, user: { select: { name: true } } },
      },
      service: { select: { id: true, name: true, durationMinutes: true, price: true } },
    },
  });

  return upcomingFirst(appointments);
}

export async function listProviderAppointments(userId: number) {
  const appointments = await prisma.appointment.findMany({
    // filtre sur une relation : les rendez-vous dont le médecin appartient à ce compte
    where: { provider: { userId } },
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      startsAt: true,
      endsAt: true,
      status: true,
      patient: { select: { id: true, name: true } },
      service: { select: { id: true, name: true, durationMinutes: true } },
    },
  });

  return upcomingFirst(appointments);
}

// seul le patient ou le médecin du rendez-vous peut l'annuler
export async function cancelAppointment(userId: number, appointmentId: number) {
  // pas à moi ? même réponse que s'il n'existait pas (404) : on ne révèle rien
  const appointment = await prisma.appointment.findFirstOrThrow({
    where: {
      id: appointmentId,
      OR: [{ patientId: userId }, { provider: { userId } }],
    },
    select: { status: true, startsAt: true },
  });

  if (appointment.status === "CANCELLED" || appointment.startsAt <= new Date()) {
    throw new NotCancellableError();
  }

  return prisma.appointment.update({
    where: { id: appointmentId },
    data: { status: "CANCELLED" },
    select: appointmentFields,
  });
}

// reçoit des rendez-vous triés du plus ancien au plus récent ;
// renvoie ceux à venir (le plus proche en premier), puis les passés (le plus récent en premier)
function upcomingFirst<T extends { startsAt: Date }>(appointments: T[]): T[] {
  const now = new Date();
  const upcoming = appointments.filter((a) => a.startsAt >= now);
  const past = appointments.filter((a) => a.startsAt < now).reverse();
  return [...upcoming, ...past];
}
