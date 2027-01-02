import type { Request, Response } from "express";
import { idSchema } from "../../lib/params.js";
import { bookingSchema } from "./appointments.schema.js";
import {
  bookAppointment,
  cancelAppointment,
  listPatientAppointments,
  listProviderAppointments,
} from "./appointments.service.js";

export async function createAppointment(req: Request, res: Response) {
  const data = bookingSchema.parse(req.body);
  res.status(201).json(await bookAppointment(res.locals.user.id, data));
}

export async function getMyAppointments(_req: Request, res: Response) {
  res.json(await listPatientAppointments(res.locals.user.id));
}

export async function getProviderAppointments(_req: Request, res: Response) {
  res.json(await listProviderAppointments(res.locals.user.id));
}

export async function cancelMyAppointment(req: Request, res: Response) {
  const id = idSchema.parse(req.params.id);
  res.json(await cancelAppointment(res.locals.user.id, id));
}
