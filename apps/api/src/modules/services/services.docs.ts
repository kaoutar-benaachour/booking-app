import { z } from "zod";
import type { ZodOpenApiPathsObject } from "zod-openapi";
import { errorSchema, json, validationErrorSchema } from "../../docs/schemas.js";
import { createServiceSchema } from "./services.schema.js";

const serviceSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    durationMinutes: z.number().int(),
    price: z.number().int(),
  })
  .meta({ id: "Service" });

const idParam = { path: z.object({ id: z.string().meta({ example: "1" }) }) };

const adminErrors = {
  401: { description: "Non connecté", content: json(errorSchema) },
  403: { description: "Réservé aux administrateurs", content: json(errorSchema) },
};

export const servicesPaths = {
  "/services": {
    get: {
      tags: ["Services"],
      summary: "Liste des services (public)",
      responses: {
        200: { description: "Liste des services", content: json(z.array(serviceSchema)) },
      },
    },
    post: {
      tags: ["Services"],
      summary: "Crée un service (ADMIN)",
      security: [{ bearerAuth: [] }],
      requestBody: { content: json(createServiceSchema) },
      responses: {
        201: { description: "Service créé", content: json(serviceSchema) },
        400: { description: "Données invalides", content: json(validationErrorSchema) },
        ...adminErrors,
      },
    },
  },
  "/services/{id}": {
    get: {
      tags: ["Services"],
      summary: "Détail d'un service (public)",
      requestParams: idParam,
      responses: {
        200: { description: "Le service", content: json(serviceSchema) },
        400: { description: "Id invalide", content: json(validationErrorSchema) },
        404: { description: "Service introuvable", content: json(errorSchema) },
      },
    },
    patch: {
      tags: ["Services"],
      summary: "Modifie un service (ADMIN)",
      security: [{ bearerAuth: [] }],
      requestParams: idParam,
      requestBody: { content: json(createServiceSchema.partial()) },
      responses: {
        200: { description: "Service modifié", content: json(serviceSchema) },
        400: { description: "Données invalides", content: json(validationErrorSchema) },
        ...adminErrors,
        404: { description: "Service introuvable", content: json(errorSchema) },
      },
    },
    delete: {
      tags: ["Services"],
      summary: "Supprime un service (ADMIN)",
      security: [{ bearerAuth: [] }],
      requestParams: idParam,
      responses: {
        204: { description: "Service supprimé" },
        ...adminErrors,
        404: { description: "Service introuvable", content: json(errorSchema) },
      },
    },
  },
} satisfies ZodOpenApiPathsObject;
