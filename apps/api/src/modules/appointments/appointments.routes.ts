import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import { createAppointment, getMyAppointments } from "./appointments.controller.js";

export const appointmentsRouter = Router();

appointmentsRouter.post("/", requireAuth, requireRole("CLIENT"), createAppointment);
appointmentsRouter.get("/me", requireAuth, requireRole("CLIENT"), getMyAppointments);
