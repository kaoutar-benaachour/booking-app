import { Router } from "express";
import {
  addService,
  editService,
  getService,
  listServices,
  removeService,
} from "./services.controller.js";

export const servicesRouter = Router();

servicesRouter.get("/", listServices);
servicesRouter.post("/", addService);
servicesRouter.get("/:id", getService);
servicesRouter.patch("/:id", editService);
servicesRouter.delete("/:id", removeService);
