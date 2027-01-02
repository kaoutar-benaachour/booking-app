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
} satisfies ZodOpenApiPathsObject;
