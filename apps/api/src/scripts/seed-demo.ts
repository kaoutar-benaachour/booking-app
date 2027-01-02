import { prisma } from "../lib/prisma.js";
import { seedDemo } from "./demo-data.js";

const result = await seedDemo();
console.log("Données de démo prêtes :", result);

await prisma.$disconnect();
