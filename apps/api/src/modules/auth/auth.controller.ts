import type { Request, Response } from "express";
import { registerSchema } from "./auth.schema.js";
import { register } from "./auth.service.js";

export async function registerUser(req: Request, res: Response) {
  const data = registerSchema.parse(req.body); // le rôle n'est pas accepté
  res.status(201).json(await register(data));
}