import type { RequestHandler } from "express";
import { type Role, verifyAccessToken } from "../lib/jwt.js";

export const requireAuth: RequestHandler = (req, res, next) => {
  const [type, token] = (req.headers.authorization ?? "").split(" ");

  if (type !== "Bearer" || !token) {
    res.status(401).json({ message: "connexion requise" });
    return;
  }

  try {
    res.locals.user = verifyAccessToken(token);
  } catch {
    res.status(401).json({ message: "Token invalide ou expiré" });
    return;
  }

  next();
};

export function requireRole(...roles: Role[]): RequestHandler {
  return (_req, res, next) => {
    if (!roles.includes(res.locals.user.role)) {
      res.status(403).json({ message: "Accès refusé" });
      return;
    }

    next();
  };
}
