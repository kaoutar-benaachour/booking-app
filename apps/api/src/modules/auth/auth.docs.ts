import { z } from "zod";
import type { ZodOpenApiPathsObject } from "zod-openapi";
import { errorSchema, json, validationErrorSchema } from "../../docs/schemas.js";
import { loginSchema, registerSchema } from "./auth.schema.js";

const userSchema = z
  .object({
    id: z.number().int(),
    name: z.string(),
    email: z.email(),
    role: z.enum(["CLIENT", "PROVIDER", "ADMIN"]),
  })
  .meta({ id: "User" });

const accessTokenSchema = z.object({
  accessToken: z.string().meta({ description: "JWT valable 15 minutes" }),
});

const refreshCookie = {
  "Set-Cookie": {
    description: "refreshToken=…; HttpOnly; SameSite=Strict; Path=/auth (valable 7 jours)",
    schema: { type: "string" as const },
  },
};

export const authPaths = {
  "/auth/register": {
    post: {
      tags: ["Authentification"],
      summary: "Crée un compte (toujours avec le rôle CLIENT)",
      requestBody: { content: json(registerSchema) },
      responses: {
        201: { description: "Compte créé", content: json(userSchema) },
        400: { description: "Données invalides", content: json(validationErrorSchema) },
        409: { description: "Email déjà utilisé", content: json(errorSchema) },
      },
    },
  },
  "/auth/login": {
    post: {
      tags: ["Authentification"],
      summary: "Connexion : renvoie un access token et pose le cookie de session",
      requestBody: { content: json(loginSchema) },
      responses: {
        200: {
          description: "Connecté",
          headers: refreshCookie,
          content: json(accessTokenSchema.extend({ user: userSchema })),
        },
        400: { description: "Données invalides", content: json(validationErrorSchema) },
        401: { description: "Email ou mot de passe incorrect", content: json(errorSchema) },
      },
    },
  },
  "/auth/me": {
    get: {
      tags: ["Authentification"],
      summary: "Utilisateur connecté",
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: "L'utilisateur", content: json(userSchema) },
        401: { description: "Non connecté ou token invalide", content: json(errorSchema) },
      },
    },
  },
  "/auth/refresh": {
    post: {
      tags: ["Authentification"],
      summary: "Renouvelle l'access token grâce au cookie de session",
      security: [{ refreshCookie: [] }],
      responses: {
        200: { description: "Nouvel access token", content: json(accessTokenSchema) },
        401: { description: "Session absente ou expirée", content: json(errorSchema) },
      },
    },
  },
  "/auth/logout": {
    post: {
      tags: ["Authentification"],
      summary: "Déconnexion : supprime la session et le cookie",
      security: [{ refreshCookie: [] }],
      responses: {
        204: { description: "Déconnecté" },
      },
    },
  },
} satisfies ZodOpenApiPathsObject;
