import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import {
  createAppointment,
  getMyAppointments,
  getProviderAppointments,
} from "./appointments.controller.js";

export const appointmentsRouter = Router();

appointmentsRouter.post("/", requireAuth, requireRole("CLIENT"), createAppointment);
appointmentsRouter.get("/me", requireAuth, requireRole("CLIENT"), getMyAppointments);

// monté sur /providers, à côté des autres routes des médecins
export const providerAppointmentsRouter = Router();

providerAppointmentsRouter.get(
  "/me/appointments",
  requireAuth,
  requireRole("PROVIDER"),
  getProviderAppointments,
);
