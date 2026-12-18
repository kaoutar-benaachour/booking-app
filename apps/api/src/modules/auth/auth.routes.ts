import { Router } from "express";
import { loginUser, registerUser } from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);