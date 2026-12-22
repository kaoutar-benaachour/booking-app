import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { getMe, loginUser, logoutUser, refreshUser, registerUser } from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);
authRouter.get("/me", requireAuth, getMe);
authRouter.post("/refresh", refreshUser);
authRouter.post("/logout", logoutUser);
