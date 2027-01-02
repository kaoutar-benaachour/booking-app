import type { ErrorRequestHandler } from "express";
import { z } from "zod";
import { Prisma } from "../generated/prisma/client.js";
import {
  NotCancellableError,
  SlotUnavailableError,
} from "../modules/appointments/appointments.service.js";

// PostgreSQL a refusé la ligne à cause de la contrainte "Appointment_no_overlap"
function isOverlapError(err: unknown) {
  return (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.message.includes("Appointment_no_overlap")
  );
}

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof z.ZodError) {
    res.status(400).json({ errors: err.issues }); // données invalides
  } else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
    res.status(404).json({ message: "Introuvable" }); // ligne absente
  } else if (err.type === "entity.parse.failed") {
    res.status(400).json({ message: "JSON invalide" });
  } else if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    res.status(409).json({ message: "Cette valeur existe déjà" });
  } else if (err instanceof SlotUnavailableError || isOverlapError(err)) {
    res.status(409).json({ message: "Ce créneau n'est pas disponible" });
  } else if (err instanceof NotCancellableError) {
    res.status(409).json({ message: "Ce rendez-vous est déjà annulé ou passé" });
  } else {
    console.error(err);
    res.status(500).json({ message: "Erreur interne" });
  }
};
