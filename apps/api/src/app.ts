import express from "express";
import { servicesRouter } from "./modules/services/services.routes.js";
import { errorHandler } from "./middlewares/error.js";

export const app = express(); 

app.use(express.json()); 

app.get("/health", (req, res) => {
  res.json({ status: "ok" }); 
});

app.use("/services", servicesRouter);

app.use(errorHandler);