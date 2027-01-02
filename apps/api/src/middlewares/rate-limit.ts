import { MemoryStore, rateLimit } from "express-rate-limit";

// le compteur de chaque adresse IP, gardé en mémoire ; exporté pour le remettre à zéro entre les tests
export const authLimiterStore = new MemoryStore();

// contre la force brute : 10 tentatives par adresse IP toutes les 15 minutes
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8", // en-tête RateLimit : le client sait combien il lui reste
  legacyHeaders: false, // pas les anciens en-têtes X-RateLimit-*
  store: authLimiterStore,
  message: { message: "Trop de tentatives, réessayez dans 15 minutes" },
});
