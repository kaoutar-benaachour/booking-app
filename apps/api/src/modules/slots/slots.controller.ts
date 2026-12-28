import type { Request, Response } from "express";
import { idSchema } from "../../lib/params.js";
import { slotsQuerySchema } from "./slots.schema.js";
import { listSlots } from "./slots.service.js";

export async function getSlots(req: Request, res: Response) {
  const providerId = idSchema.parse(req.params.id);
  const { date, serviceId } = slotsQuerySchema.parse(req.query);
  res.json(await listSlots(providerId, serviceId, date));
}
