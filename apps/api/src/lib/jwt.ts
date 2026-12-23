import "dotenv/config";
import jwt from "jsonwebtoken";
import { z } from "zod";

export type Role = "CLIENT" | "PROVIDER" | "ADMIN";

const secret = process.env.JWT_SECRET ?? "";
if (!secret) throw new Error("JWT_SECRET est manquant dans .env");

export function createAccessToken(user: { id: number; role: string }) {
  return jwt.sign({ role: user.role }, secret, {
    subject: String(user.id),
    expiresIn: "15m",
  });
}

const payloadSchema = z.object({
  sub: z.coerce.number().int().positive(),
  role: z.enum(["CLIENT", "PROVIDER", "ADMIN"]),
});

export function verifyAccessToken(token: string) {
  const payload = payloadSchema.parse(jwt.verify(token, secret, { algorithms: ["HS256"] }));
  return { id: payload.sub, role: payload.role };
}
