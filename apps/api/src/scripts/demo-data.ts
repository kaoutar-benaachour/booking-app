import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { toMinutes } from "../lib/time.js";
import { bookAppointment } from "../modules/appointments/appointments.service.js";
import { listSlots } from "../modules/slots/slots.service.js";

// mot de passe public des comptes de démo (documenté dans le README)
export const DEMO_PASSWORD = "demo-booking-2027";
export const DEMO_PATIENT_EMAIL = "patient@demo.example.com";

type Range = { dayOfWeek: number; start: string; end: string };

const services = [
  { name: "Consultation générale", durationMinutes: 30, price: 25000 },
  { name: "Consultation spécialisée", durationMinutes: 45, price: 40000 },
  { name: "Téléconsultation", durationMinutes: 20, price: 20000 },
  { name: "Bilan complet", durationMinutes: 60, price: 60000 },
];

const weekdays = [1, 2, 3, 4, 5];

const doctors: {
  name: string;
  email: string;
  specialty: string;
  bio: string;
  timeZone: string;
  ranges: Range[];
}[] = [
  {
    name: "Dr Salma Bennani",
    email: "salma.bennani@demo.example.com",
    specialty: "Médecine générale",
    bio: "Médecin généraliste, suivi des familles et prévention.",
    timeZone: "Africa/Casablanca",
    ranges: weekdays.flatMap((dayOfWeek) => [
      { dayOfWeek, start: "09:00", end: "12:30" },
      { dayOfWeek, start: "14:00", end: "18:00" },
    ]),
  },
  {
    name: "Dr Youssef Alaoui",
    email: "youssef.alaoui@demo.example.com",
    specialty: "Cardiologie",
    bio: "Cardiologue, bilans cardiaques et suivi de l'hypertension.",
    timeZone: "Africa/Casablanca",
    ranges: [
      { dayOfWeek: 2, start: "08:30", end: "12:00" },
      { dayOfWeek: 4, start: "08:30", end: "12:00" },
      { dayOfWeek: 6, start: "09:00", end: "13:00" },
    ],
  },
  {
    name: "Dr Claire Martin",
    email: "claire.martin@demo.example.com",
    specialty: "Dermatologie",
    bio: "Dermatologue, dépistage et soins de la peau.",
    timeZone: "Europe/Paris",
    ranges: [
      { dayOfWeek: 1, start: "09:00", end: "13:00" },
      { dayOfWeek: 2, start: "14:00", end: "19:00" },
      { dayOfWeek: 4, start: "09:00", end: "13:00" },
    ],
  },
  {
    name: "Dr Emily Carter",
    email: "emily.carter@demo.example.com",
    specialty: "Pédiatrie",
    bio: "Pédiatre, suivi de la naissance à l'adolescence.",
    timeZone: "America/Toronto",
    ranges: weekdays.map((dayOfWeek) => ({ dayOfWeek, start: "08:00", end: "16:00" })),
  },
];

// crée le compte s'il n'existe pas ; sinon ne change que son nom et son rôle
async function demoUser(
  name: string,
  email: string,
  role: "CLIENT" | "PROVIDER",
  passwordHash: string,
) {
  return prisma.user.upsert({
    where: { email },
    update: { name, role },
    create: { name, email, role, passwordHash },
    select: { id: true },
  });
}

// un service est reconnu par son nom (le modèle n'a pas de champ unique)
async function demoService(service: (typeof services)[number]) {
  const existing = await prisma.service.findFirst({ where: { name: service.name } });
  if (existing) {
    return prisma.service.update({ where: { id: existing.id }, data: service });
  }
  return prisma.service.create({ data: service });
}

export async function seedDemo() {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const createdServices = [];
  for (const service of services) createdServices.push(await demoService(service));

  const providerIds: number[] = [];
  for (const doctor of doctors) {
    const user = await demoUser(doctor.name, doctor.email, "PROVIDER", passwordHash);
    const profile = { specialty: doctor.specialty, bio: doctor.bio, timeZone: doctor.timeZone };
    const provider = await prisma.provider.upsert({
      where: { userId: user.id },
      update: profile,
      create: { userId: user.id, ...profile },
      select: { id: true },
    });

    // les horaires de démo sont remplacés en bloc, comme PUT /providers/me/availability
    await prisma.$transaction([
      prisma.availability.deleteMany({ where: { providerId: provider.id } }),
      prisma.availability.createMany({
        data: doctor.ranges.map((range) => ({
          providerId: provider.id,
          dayOfWeek: range.dayOfWeek,
          startMinutes: toMinutes(range.start),
          endMinutes: toMinutes(range.end),
        })),
      }),
    ]);
    providerIds.push(provider.id);
  }

  const patient = await demoUser("Patient Démo", DEMO_PATIENT_EMAIL, "CLIENT", passwordHash);
  await ensureUpcomingAppointment(patient.id, providerIds[0], createdServices[0].id);

  return { services: createdServices.length, doctors: providerIds.length };
}

// le patient de démo a toujours un rendez-vous à venir, pris sur un vrai créneau libre
async function ensureUpcomingAppointment(patientId: number, providerId: number, serviceId: number) {
  const upcoming = await prisma.appointment.count({
    where: { patientId, status: "CONFIRMED", startsAt: { gt: new Date() } },
  });
  if (upcoming > 0) return;

  let date = Temporal.Now.plainDateISO().add({ days: 1 });
  for (let i = 0; i < 14; i++, date = date.add({ days: 1 })) {
    const [first] = await listSlots(providerId, serviceId, date);
    if (first) {
      await bookAppointment(patientId, {
        providerId,
        serviceId,
        startsAt: Temporal.Instant.from(first),
      });
      return;
    }
  }
}
