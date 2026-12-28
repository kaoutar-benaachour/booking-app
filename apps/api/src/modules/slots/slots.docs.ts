import { z } from "zod";
import type { ZodOpenApiPathsObject } from "zod-openapi";
import { errorSchema, json, validationErrorSchema } from "../../docs/schemas.js";
import { slotsQuerySchema } from "./slots.schema.js";

const slotSchema = z.string().meta({
  description: "Début du créneau, avec le décalage du fuseau du médecin",
  example: "2027-01-04T09:00:00+01:00",
});

export const slotsPaths = {
  "/providers/{id}/slots": {
    get: {
      tags: ["Créneaux"],
      summary: "Créneaux libres d'un médecin pour une date et un service (public)",
      requestParams: {
        path: z.object({ id: z.string().meta({ example: "1" }) }),
        query: slotsQuerySchema,
      },
      responses: {
        200: {
          description: "Créneaux triés, sans ceux déjà passés",
          content: json(z.array(slotSchema)),
        },
        400: { description: "Date ou service invalide", content: json(validationErrorSchema) },
        404: { description: "Médecin ou service introuvable", content: json(errorSchema) },
      },
    },
  },
} satisfies ZodOpenApiPathsObject;
