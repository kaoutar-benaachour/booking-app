import "dotenv/config"; // charge .env dans process.env, sans écraser les variables déjà définies
import { z } from "zod";

export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().regex(/^postgres(ql)?:\/\//, "URL PostgreSQL attendue (postgresql://…)"),
  JWT_SECRET: z.string().min(32, "Au moins 32 caractères, générés aléatoirement"),
  // les sites autorisés à appeler l'API depuis un navigateur, séparés par des virgules
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:5173")
    .transform((value) => value.split(",").map((origin) => origin.trim())),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  // on arrête tout de suite, avec un message clair, plutôt que de planter plus tard
  throw new Error(`Variables d'environnement invalides :\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
