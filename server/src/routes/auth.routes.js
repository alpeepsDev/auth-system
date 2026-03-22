import { Router } from "express";
import {
  login,
  logout,
  me,
  register,
  updatePassword,
} from "../controllers/auth.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireCsrf } from "../middlewares/csrf.middleware.js";
import { requireRole } from "../middlewares/rbac.middleware.js";
import {
  authLimiter,
  passwordLimiter,
} from "../middlewares/rateLimit.middleware.js";

const router = Router();

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.get("/me", requireAuth, me);
router.post("/logout", requireAuth, logout);
router.post(
  "/change-password",
  requireAuth,
  requireCsrf,
  passwordLimiter,
  updatePassword,
);

export default router;
