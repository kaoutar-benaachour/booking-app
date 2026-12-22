import type { ErrorRequestHandler } from "express";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ errors: err.issues }); // données invalides
  } else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
    res.status(404).json({ message: "Introuvable" }); // ligne absente
  } else if (err.type === "entity.parse.failed") {
    res.status(400).json({ message: "JSON invalide" });
  } else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    res.status(409).json({ message: "Cette valeur existe déjà" });
  } else {
    console.error(err);
    res.status(500).json({ message: "Erreur interne" });
  }
};
