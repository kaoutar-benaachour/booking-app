import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import { getAvailability, putAvailability } from "./availability.controller.js";

export const availabilityRouter = Router();

availabilityRouter.get("/:id/availability", getAvailability);
availabilityRouter.put("/me/availability", requireAuth, requireRole("PROVIDER"), putAvailability);
