import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import dotenv from "dotenv";

export default function () {
  const env = dotenv.parse(readFileSync(".env.test"));

  if (!env.DATABASE_URL?.endsWith("/booking_test")) {
    throw new Error("Les tests doivent utiliser la base booking_test");
  }

  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, ...env },
  });
}
