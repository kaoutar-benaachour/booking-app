import type { Request, Response } from "express";
import { findAllServices } from "./services.service.js";

export async function listServices(req: Request, res: Response) {
  const services = await findAllServices(); // attend la réponse de la base
  res.json(services);
}