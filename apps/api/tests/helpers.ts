import request from "supertest";
import { app } from "../src/app.js";
import type { Role } from "../src/lib/jwt.js";
import { prisma } from "../src/lib/prisma.js";

export async function tokenFor(role: Role) {
  const user = {
    name: "Test User",
    email: `${role.toLowerCase()}@test.com`,
    password: "motdepasse123",
  };

  await request(app).post("/auth/register").send(user);
  await prisma.user.update({ where: { email: user.email }, data: { role } });

  const res = await request(app)
    .post("/auth/login")
    .send({ email: user.email, password: user.password });
  return res.body.accessToken;
}
