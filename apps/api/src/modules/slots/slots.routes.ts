import { Router } from "express";
import { getSlots } from "./slots.controller.js";

export const slotsRouter = Router();

slotsRouter.get("/:id/slots", getSlots);
