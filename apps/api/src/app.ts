import cookieParser from "cookie-parser";
import express from "express";
import { errorHandler } from "./middlewares/error.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { providersRouter } from "./modules/providers/providers.routes.js";
import { servicesRouter } from "./modules/services/services.routes.js";

export const app = express();

app.use(express.json());
app.use(cookieParser()); // remplit req.cookies

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/services", servicesRouter);
app.use("/auth", authRouter);
app.use("/providers", providersRouter);

app.use(errorHandler);
