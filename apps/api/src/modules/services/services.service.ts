// export type Service = {
//   id: number;
//   name: string;
//   durationMinutes: number;
//   price: number;
// };

// const services: Service[] = [
//   { id: 1, name: "Consultation", durationMinutes: 30, price: 200 },
//   { id: 2, name: "Suivi", durationMinutes: 15, price: 100 },
// ];

// export function findAllServices(): Service[] {
//   return services;
// }


import { prisma } from "../../lib/prisma.js";
import type { CreateServiceInput } from "./services.schema.js";

export function findAllServices() {
  return prisma.service.findMany(); // équivaut à SELECT * FROM "Service"
}

export function createService(data: CreateServiceInput) {
  return prisma.service.create({ data }); // ajoute une ligne
}

export function findServiceById(id: number) {
  return prisma.service.findUniqueOrThrow({ where: { id } });
}

export function updateService(id: number, data: Partial<CreateServiceInput>) {
  return prisma.service.update({ where: { id }, data: data as object });
}

export function deleteService(id: number) {
  return prisma.service.delete({ where: { id } });
}