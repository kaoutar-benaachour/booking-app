import type { Request, Response } from "express";
import { findAllServices } from "./services.service.js";
import { createService } from "./services.service.js";
import { createServiceSchema } from "./services.schema.js";

export async function listServices(req: Request, res: Response) {
  const services = await findAllServices(); // attend la réponse de la base
  res.json(services);
}

export async function addService(req: Request, res: Response) {
  const result = createServiceSchema.safeParse(req.body); // valide

  if (!result.success) {
    res.status(400).json({ errors: result.error.issues }); // données invalides
    return;
  }

  const service = await createService(result.data);
  res.status(201).json(service); // 201 = créé
}