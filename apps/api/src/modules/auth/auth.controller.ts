import type { Request, Response } from "express";
import { loginSchema, registerSchema } from "./auth.schema.js";
import { login, register } from "./auth.service.js";
import { createAccessToken } from "../../lib/jwt.js";

export async function registerUser(req: Request, res: Response) {
  const data = registerSchema.parse(req.body); // le rôle n'est pas accepté
  res.status(201).json(await register(data));
}

export async function loginUser(req: Request, res: Response){
  const data = loginSchema.parse(req.body);
  const user = await login(data);

  if (!user) {
    res.status(401).json({message: "Email ou mot de passe incorrect"});
    return;
  }

  res.json({ accessToken: createAccessToken(user), user });
}