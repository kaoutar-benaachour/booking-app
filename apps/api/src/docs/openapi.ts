import { z } from "zod";
import { createDocument } from "zod-openapi";
import { appointmentsPaths } from "../modules/appointments/appointments.docs.js";
import { authPaths } from "../modules/auth/auth.docs.js";
import { availabilityPaths } from "../modules/availability/availability.docs.js";
import { providersPaths } from "../modules/providers/providers.docs.js";
import { servicesPaths } from "../modules/services/services.docs.js";
import { slotsPaths } from "../modules/slots/slots.docs.js";
import { json } from "./schemas.js";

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
      refreshCookie: { type: "apiKey", in: "cookie", name: "refreshToken" },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Système"],
        summary: "Vérifie que l'API répond",
        responses: {
          200: { description: "OK", content: json(z.object({ status: z.literal("ok") })) },
        },
      },
    },
    ...authPaths,
    ...servicesPaths,
    ...providersPaths,
    ...availabilityPaths,
    ...slotsPaths,
    ...appointmentsPaths,
  },
});
