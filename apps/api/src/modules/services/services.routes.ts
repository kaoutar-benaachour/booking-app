import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import {
  addService,
  editService,
  getService,
  listServices,
  removeService,
} from "./services.controller.js";

export const servicesRouter = Router();

servicesRouter.get("/", listServices);
servicesRouter.post("/", requireAuth, requireRole("ADMIN"), addService);
servicesRouter.get("/:id", getService);
servicesRouter.patch("/:id", requireAuth, requireRole("ADMIN"), editService);
servicesRouter.delete("/:id", requireAuth, requireRole("ADMIN"), removeService);
