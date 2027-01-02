import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import { createAppointment } from "./appointments.controller.js";

export const appointmentsRouter = Router();

appointmentsRouter.post("/", requireAuth, requireRole("CLIENT"), createAppointment);
