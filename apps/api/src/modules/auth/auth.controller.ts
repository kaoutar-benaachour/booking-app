import type { Request, Response } from "express";
import { env } from "../../lib/env.js";
import { createAccessToken } from "../../lib/jwt.js";
import { loginSchema, registerSchema } from "./auth.schema.js";
import {
  createRefreshToken,
  deleteRefreshToken,
  findUserById,
  findUserByRefreshToken,
  login,
  REFRESH_TOKEN_DURATION,
  register,
} from "./auth.service.js";

export async function registerUser(req: Request, res: Response) {
  const data = registerSchema.parse(req.body); // le rôle n'est pas accepté
  res.status(201).json(await register(data));
}

export async function loginUser(req: Request, res: Response) {
  const data = loginSchema.parse(req.body);
  const user = await login(data);

  if (!user) {
    res.status(401).json({ message: "Email ou mot de passe incorrect" });
    return;
  }

  const refreshToken = await createRefreshToken(user.id);
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/", // le frontend l'envoie à /api/auth/refresh, l'API directement à /auth/refresh
    maxAge: REFRESH_TOKEN_DURATION,
  });

  res.json({ accessToken: createAccessToken(user), user });
}

export async function getMe(_req: Request, res: Response) {
  res.json(await findUserById(res.locals.user.id));
}

export async function refreshUser(req: Request, res: Response) {
  const token = req.cookies.refreshToken;
  const user = typeof token === "string" ? await findUserByRefreshToken(token) : null;

  if (!user) {
    res.status(401).json({ message: "Session expirée, reconnectez-vous" });
    return;
  }

  res.json({ accessToken: createAccessToken(user) });
}

export async function logoutUser(req: Request, res: Response) {
  const token = req.cookies.refreshToken;
  if (typeof token === "string") await deleteRefreshToken(token);

  res.clearCookie("refreshToken", { path: "/" });
  res.status(204).send();
}
