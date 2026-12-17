import { Router } from "express";
import { editService, getService, listServices, removeService } from "./services.controller.js";
import { addService } from "./services.controller.js";

export const servicesRouter = Router();

servicesRouter.get("/", listServices);
servicesRouter.post("/", addService);
servicesRouter.get("/:id", getService);  
servicesRouter.patch("/:id", editService);
servicesRouter.delete("/:id", removeService);