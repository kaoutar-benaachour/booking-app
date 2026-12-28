import { z } from "zod";
import type { ZodOpenApiPathsObject } from "zod-openapi";
import { errorSchema, json, validationErrorSchema } from "../../docs/schemas.js";
import { createProviderSchema } from "./providers.schema.js";

const providerSchema = z
  .object({
    id: z.number().int(),
    specialty: z.string(),
    bio: z.string().nullable(),
    timeZone: z.string().meta({ example: "Africa/Casablanca" }),
    user: z.object({ name: z.string() }),
  })
  .meta({ id: "Provider" });

const idParam = { path: z.object({ id: z.string().meta({ example: "1" }) }) };

export const providersPaths = {
  "/providers": {
    get: {
      tags: ["Médecins"],
      summary: "Liste des médecins (public)",
      responses: {
        200: { description: "Liste des médecins", content: json(z.array(providerSchema)) },
      },
    },
    post: {
      tags: ["Médecins"],
      summary: "Transforme un client en médecin (ADMIN)",
      security: [{ bearerAuth: [] }],
      requestBody: { content: json(createProviderSchema) },
      responses: {
        201: { description: "Profil créé", content: json(providerSchema) },
        400: { description: "Données invalides", content: json(validationErrorSchema) },
        401: { description: "Non connecté", content: json(errorSchema) },
        403: { description: "Réservé aux administrateurs", content: json(errorSchema) },
        404: { description: "Utilisateur introuvable", content: json(errorSchema) },
        409: { description: "Pas un client, ou déjà médecin", content: json(errorSchema) },
      },
    },
  },
  "/providers/{id}": {
    get: {
      tags: ["Médecins"],
      summary: "Fiche d'un médecin (public)",
      requestParams: idParam,
      responses: {
        200: { description: "Le médecin", content: json(providerSchema) },
        400: { description: "Id invalide", content: json(validationErrorSchema) },
        404: { description: "Médecin introuvable", content: json(errorSchema) },
      },
    },
  },
} satisfies ZodOpenApiPathsObject;
