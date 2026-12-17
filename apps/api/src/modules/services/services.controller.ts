import type { Request, Response } from "express";
import { findAllServices } from "./services.service.js";

export function listServices(req: Request, res: Response) {
  const services = findAllServices();
  res.json(services);
}