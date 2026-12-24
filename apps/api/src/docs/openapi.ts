import { createDocument } from "zod-openapi";
import { providersPaths } from "../modules/providers/providers.docs.js";

export const openApiDocument = createDocument({
  openapi: "3.1.0",
  info: {
    title: "Booking API",
    version: "0.3.0",
    description: "API de réservation de rendez-vous médicaux.",
  },
  components: {
    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },
  },
  paths: {
    ...providersPaths,
  },
});
