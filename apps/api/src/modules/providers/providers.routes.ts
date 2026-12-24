import { Router } from "express";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import { addProvider, getProvider, getProviders } from "./providers.controller.js";

export const providersRouter = Router();

providersRouter.get("/", getProviders);
providersRouter.get("/:id", getProvider);
providersRouter.post("/", requireAuth, requireRole("ADMIN"), addProvider);
