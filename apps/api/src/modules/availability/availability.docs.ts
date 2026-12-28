import { z } from "zod";
import type { ZodOpenApiPathsObject } from "zod-openapi";
import { errorSchema, json, validationErrorSchema } from "../../docs/schemas.js";
import { availabilitySchema } from "./availability.schema.js";

const slotSchema = z
  .object({
    dayOfWeek: z.number().int().meta({ description: "1 = lundi … 7 = dimanche", example: 1 }),
    start: z.string().meta({ example: "09:00" }),
    end: z.string().meta({ example: "12:30" }),
  })
  .meta({ id: "AvailabilitySlot" });

const idParam = { path: z.object({ id: z.string().meta({ example: "1" }) }) };

export const availabilityPaths = {
  "/providers/{id}/availability": {
    get: {
      tags: ["Horaires"],
      summary: "Horaires hebdomadaires d'un médecin (public)",
      requestParams: idParam,
      responses: {
        200: {
          description: "Plages triées par jour puis heure",
          content: json(z.array(slotSchema)),
        },
        400: { description: "Id invalide", content: json(validationErrorSchema) },
        404: { description: "Médecin introuvable", content: json(errorSchema) },
      },
    },
  },
  "/providers/me/availability": {
    put: {
      tags: ["Horaires"],
      summary: "Remplace tous mes horaires (PROVIDER)",
      security: [{ bearerAuth: [] }],
      requestBody: { content: json(availabilitySchema) },
      responses: {
        200: { description: "Horaires enregistrés", content: json(z.array(slotSchema)) },
        400: {
          description: "Format, ordre ou chevauchement invalide",
          content: json(validationErrorSchema),
        },
        401: { description: "Non connecté", content: json(errorSchema) },
        403: { description: "Réservé aux médecins", content: json(errorSchema) },
        404: { description: "Profil médecin introuvable", content: json(errorSchema) },
      },
    },
  },
} satisfies ZodOpenApiPathsObject;
