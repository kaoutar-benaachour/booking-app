import type { Request, Response } from "express";
import { deleteService, findAllServices, findServiceById, updateService } from "./services.service.js";
import { createService } from "./services.service.js";
import { createServiceSchema } from "./services.schema.js";
import { z } from "zod";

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

// l'URL contient du texte : on le convertit en nombre
const idSchema = z.coerce.number().int().positive();

export async function getService(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  res.json(await findServiceById(id));
}

export async function editService(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  const data = createServiceSchema.partial().parse(req.body); // champs facultatifs
  res.json(await updateService(id, data));
}

export async function removeService(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  await deleteService(id);
  res.status(204).send(); // réussi, sans contenu
}