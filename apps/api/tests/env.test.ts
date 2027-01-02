import { describe, expect, it } from "vitest";
import { envSchema } from "../src/lib/env.js";

const valid = {
  DATABASE_URL: "postgresql://user:pass@localhost:5432/db",
  JWT_SECRET: "a".repeat(32),
};

describe("envSchema", () => {
  it("accepte une configuration valide et applique les valeurs par défaut", () => {
    expect(envSchema.parse(valid)).toEqual({
      ...valid,
      NODE_ENV: "development",
      PORT: 3000,
      CORS_ORIGINS: ["http://localhost:5173"],
    });
  });

  it("convertit PORT en nombre", () => {
    expect(envSchema.parse({ ...valid, PORT: "8080" }).PORT).toBe(8080);
  });

  it("refuse un JWT_SECRET trop court", () => {
    const result = envSchema.safeParse({ ...valid, JWT_SECRET: "court" });

    expect(result.error?.issues[0].path).toEqual(["JWT_SECRET"]);
  });

  it("refuse une DATABASE_URL absente ou qui n'est pas PostgreSQL", () => {
    expect(envSchema.safeParse({ ...valid, DATABASE_URL: undefined }).success).toBe(false);
    expect(envSchema.safeParse({ ...valid, DATABASE_URL: "mysql://x" }).success).toBe(false);
  });

  it("refuse un NODE_ENV inconnu", () => {
    expect(envSchema.safeParse({ ...valid, NODE_ENV: "prod" }).success).toBe(false);
  });

  it("découpe CORS_ORIGINS en liste", () => {
    const env = envSchema.parse({ ...valid, CORS_ORIGINS: "https://a.com, https://b.com" });

    expect(env.CORS_ORIGINS).toEqual(["https://a.com", "https://b.com"]);
  });
});
