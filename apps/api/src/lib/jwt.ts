import "dotenv/config";
import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET ?? "";
if (!secret) throw new Error("JWT_SECRET est manquant dans .env");

export function createAccessToken(user: { id: number; role: string }) {
  return jwt.sign({ role: user.role }, secret, {
    subject: String(user.id),
    expiresIn: "15m",
  });
}