import { Router } from "express";
import { registerUser } from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/register", registerUser);