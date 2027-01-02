import { Router } from "express";
import { requireAuth } from "../../middlewares/auth.js";
import { authLimiter } from "../../middlewares/rate-limit.js";
import { getMe, loginUser, logoutUser, refreshUser, registerUser } from "./auth.controller.js";

export const authRouter = Router();

authRouter.post("/register", authLimiter, registerUser);
authRouter.post("/login", authLimiter, loginUser);
authRouter.get("/me", requireAuth, getMe);
authRouter.post("/refresh", refreshUser);
authRouter.post("/logout", logoutUser);
