import type { Request, Response } from "express";
import { z } from "zod";
import { createProviderSchema } from "./providers.schema.js";
import { createProvider, findProviderById, listProviders } from "./providers.service.js";

const idSchema = z.coerce.number().int().positive();

export async function getProviders(_req: Request, res: Response) {
  res.json(await listProviders());
}

export async function getProvider(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  res.json(await findProviderById(id));
}

export async function addProvider(req: Request, res: Response) {
  const data = createProviderSchema.parse(req.body);
  const provider = await createProvider(data);

  if (!provider) {
    res.status(409).json({ message: "Seul un client peut devenir médecin" });
    return;
  }

  res.status(201).json(provider);
}
