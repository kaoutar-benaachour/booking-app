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
  return prisma.service.update({ where: { id }, data });
}

export function deleteService(id: number) {
  return prisma.service.delete({ where: { id } });
}
