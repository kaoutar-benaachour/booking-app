import { Router } from "express";
import { listServices } from "./services.controller.js";
import { addService } from "./services.controller.js";

export const servicesRouter = Router();

servicesRouter.get("/", listServices);
servicesRouter.post("/", addService);