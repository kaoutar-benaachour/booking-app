import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { openApiDocument } from "./docs/openapi.js";
import { swaggerPageRouter } from "./docs/swagger-page.js";
import { env } from "./lib/env.js";
import { errorHandler } from "./middlewares/error.js";
import {
  appointmentsRouter,
  providerAppointmentsRouter,
} from "./modules/appointments/appointments.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { availabilityRouter } from "./modules/availability/availability.routes.js";
import { providersRouter } from "./modules/providers/providers.routes.js";
import { servicesRouter } from "./modules/services/services.routes.js";
import { slotsRouter } from "./modules/slots/slots.routes.js";

export const app = express();

// derrière le proxy de l'hébergeur, la vraie IP du client est dans l'en-tête X-Forwarded-For
if (env.NODE_ENV === "production") app.set("trust proxy", 1);

// en-têtes HTTP de sécurité ; le passage forcé en https seulement en production (en local on est en http)
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        scriptSrc: ["'self'", "https://cdn.jsdelivr.net"], // Swagger UI
        upgradeInsecureRequests: env.NODE_ENV === "production" ? [] : null,
      },
    },
  }),
);
app.use(cors({ origin: env.CORS_ORIGINS, credentials: true })); // credentials : autorise le cookie du refresh token
app.use(express.json());
app.use(cookieParser()); // remplit req.cookies

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/services", servicesRouter);
app.use("/auth", authRouter);
app.use("/providers", providersRouter);
app.use("/providers", availabilityRouter);
app.use("/providers", slotsRouter);
app.use("/providers", providerAppointmentsRouter);
app.use("/appointments", appointmentsRouter);
app.get("/docs/openapi.json", (_req, res) => {
  res.json(openApiDocument);
});
app.use("/docs", swaggerPageRouter);

app.use(errorHandler);

export default app; // Vercel cherche l'application dans l'export par défaut
