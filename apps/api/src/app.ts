import cookieParser from "cookie-parser";
import express from "express";
import swaggerUi from "swagger-ui-express";
import { openApiDocument } from "./docs/openapi.js";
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
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

app.use(errorHandler);
