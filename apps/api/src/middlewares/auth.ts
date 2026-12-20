import type { RequestHandler } from "express";
import { verifyAccessToken } from "../lib/jwt.js";

export const requireAuth: RequestHandler = (req, res, next) => {
    const [type, token] = (req.headers.authorization ?? "").split(" ");

    if(type !== "Bearer" || !token) {
        res.status(401).json({ message: "connexion requise" });
        return;
    }

    try {
        res.locals.user = verifyAccessToken(token);
    } catch {
        res.status(401).json({ message: "Token inavalide ou expiré"});
        return;
    }

    next();
}