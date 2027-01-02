import { z } from "zod";
import type { ZodOpenApiPathsObject } from "zod-openapi";
import { errorSchema, json, validationErrorSchema } from "../../docs/schemas.js";
import { bookingSchema } from "./appointments.schema.js";

const appointmentSchema = z
  .object({
    id: z.number().int().meta({ example: 1 }),
    startsAt: z
      .string()
      .meta({ description: "Instant en UTC", example: "2027-01-04T08:00:00.000Z" }),
    endsAt: z.string().meta({ description: "Instant en UTC", example: "2027-01-04T08:30:00.000Z" }),
    status: z.enum(["CONFIRMED", "CANCELLED"]),
    providerId: z.number().int().meta({ example: 1 }),
    serviceId: z.number().int().meta({ example: 1 }),
  })
  .meta({ id: "Appointment" });

const utc = (example: string) => z.string().meta({ description: "Instant en UTC", example });

const patientAppointmentSchema = z
  .object({
    id: z.number().int().meta({ example: 1 }),
    startsAt: utc("2027-01-04T08:00:00.000Z"),
    endsAt: utc("2027-01-04T08:30:00.000Z"),
    status: z.enum(["CONFIRMED", "CANCELLED"]),
    provider: z.object({
      id: z.number().int(),
      specialty: z.string().meta({ example: "Cardiologie" }),
      timeZone: z.string().meta({ example: "Europe/Paris" }),
      user: z.object({ name: z.string().meta({ example: "Dr Sara" }) }),
    }),
    service: z.object({
      id: z.number().int(),
      name: z.string().meta({ example: "Consultation" }),
      durationMinutes: z.number().int().meta({ example: 30 }),
      price: z.number().int().meta({ description: "En centimes", example: 2500 }),
    }),
  })
  .meta({ id: "PatientAppointment" });

const providerAppointmentSchema = z
  .object({
    id: z.number().int().meta({ example: 1 }),
    startsAt: utc("2027-01-04T08:00:00.000Z"),
    endsAt: utc("2027-01-04T08:30:00.000Z"),
    status: z.enum(["CONFIRMED", "CANCELLED"]),
    patient: z.object({ id: z.number().int(), name: z.string().meta({ example: "Ali" }) }),
    service: z.object({
      id: z.number().int(),
      name: z.string().meta({ example: "Consultation" }),
      durationMinutes: z.number().int().meta({ example: 30 }),
    }),
  })
  .meta({ id: "ProviderAppointment" });

const upcomingFirst =
  "À venir d'abord (le plus proche en premier), puis les passés (le plus récent en premier)";

export const appointmentsPaths = {
  "/appointments": {
    post: {
      tags: ["Rendez-vous"],
      summary: "Réserve un créneau libre (CLIENT)",
      description:
        "startsAt doit être l'un des créneaux renvoyés par GET /providers/{id}/slots. Le patient est celui du token.",
      security: [{ bearerAuth: [] }],
      requestBody: { content: json(bookingSchema) },
      responses: {
        201: { description: "Rendez-vous confirmé", content: json(appointmentSchema) },
        400: { description: "Données invalides", content: json(validationErrorSchema) },
        401: { description: "Non connecté", content: json(errorSchema) },
        403: { description: "Réservé aux patients", content: json(errorSchema) },
        404: { description: "Médecin ou service introuvable", content: json(errorSchema) },
        409: {
          description: "Créneau non proposé ou déjà réservé",
          content: json(errorSchema),
        },
      },
    },
  },
  "/appointments/me": {
    get: {
      tags: ["Rendez-vous"],
      summary: "Mes rendez-vous (CLIENT)",
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: upcomingFirst, content: json(z.array(patientAppointmentSchema)) },
        401: { description: "Non connecté", content: json(errorSchema) },
        403: { description: "Réservé aux patients", content: json(errorSchema) },
      },
    },
  },
  "/appointments/{id}/cancel": {
    patch: {
      tags: ["Rendez-vous"],
      summary: "Annule un rendez-vous (le patient ou le médecin concerné)",
      description: "Le rendez-vous passe au statut CANCELLED et son créneau redevient disponible.",
      security: [{ bearerAuth: [] }],
      requestParams: { path: z.object({ id: z.string().meta({ example: "1" }) }) },
      responses: {
        200: { description: "Rendez-vous annulé", content: json(appointmentSchema) },
        400: { description: "Id invalide", content: json(validationErrorSchema) },
        401: { description: "Non connecté", content: json(errorSchema) },
        403: { description: "Réservé aux patients et aux médecins", content: json(errorSchema) },
        404: {
          description: "Rendez-vous introuvable, ou qui ne vous concerne pas",
          content: json(errorSchema),
        },
        409: { description: "Déjà annulé ou déjà passé", content: json(errorSchema) },
      },
    },
  },
  "/providers/me/appointments": {
    get: {
      tags: ["Rendez-vous"],
      summary: "Mon planning (PROVIDER)",
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: upcomingFirst, content: json(z.array(providerAppointmentSchema)) },
        401: { description: "Non connecté", content: json(errorSchema) },
        403: { description: "Réservé aux médecins", content: json(errorSchema) },
      },
    },
  },
} satisfies ZodOpenApiPathsObject;
