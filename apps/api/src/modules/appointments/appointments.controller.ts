import type { Request, Response } from "express";
import { bookingSchema } from "./appointments.schema.js";
import { bookAppointment } from "./appointments.service.js";

export async function createAppointment(req: Request, res: Response) {
  const data = bookingSchema.parse(req.body);
  res.status(201).json(await bookAppointment(res.locals.user.id, data));
}
