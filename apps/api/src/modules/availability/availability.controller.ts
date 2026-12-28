import type { Request, Response } from "express";
import { idSchema } from "../../lib/params.js";
import { availabilitySchema } from "./availability.schema.js";
import { listAvailability, replaceAvailability } from "./availability.service.js";

export async function getAvailability(req: Request, res: Response) {
  const providerId = idSchema.parse(req.params.id);
  res.json(await listAvailability(providerId));
}

export async function putAvailability(req: Request, res: Response) {
  const { slots } = availabilitySchema.parse(req.body);
  res.json(await replaceAvailability(res.locals.user.id, slots));
}
