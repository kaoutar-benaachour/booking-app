import type { Request, Response } from "express";
import { bookingSchema } from "./appointments.schema.js";
import {
  bookAppointment,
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
