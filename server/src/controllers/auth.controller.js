import { getSessionCookieOptions } from "../config/cookies.js";
import {
  changePassword,
  loginUser,
  logoutByRawToken,
  registerUser,
} from "../services/auth.service.js";
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
} from "../validators/auth.validators.js";

const COOKIE_NAME = process.env.SESSION_COOKIE_NAME;

export async function register(req, res, next) {
  try {
    const data = registerSchema.parse(req.body);

    const user = await registerUser(data);

    return res.status(200).json({
      message: "User registered successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const data = loginSchema.parse(req.body);

    const result = await loginUser({
      ...data,
      ipAddress: req.ip,
      userAgent: req.get("user-agent") || "unknown",
    });

    res.cookie(COOKIE_NAME, result.rawSessionToken, {
      ...getSessionCookieOptions(),
      expires: result.session.expiresAt,
    });

    return res.status(200).json({
      message: "Logged in successfully",
      csrfToken: result.rawCsrfToken,
      user: result.user,
    });
  } catch (error) {
    if (error.message === "AUTH_INVALID") {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    next(error);
  }
}

export async function me(req, res) {
  return res.status(200).json({
    user: req.user,
  });
}

export async function logout(req, res, next) {
  try {
    const rawSessionToken = req.cookies[COOKIE_NAME];
    await logoutByRawToken(rawSessionToken);

    res.clearCookie(COOKIE_NAME, getSessionCookieOptions());

    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function updatePassword(req, res, next) {
  try {
    const data = changePasswordSchema.parse(req.body);

    await changePassword({
      userId: req.user.id,
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
      currentRawSessionToken: req.rawSessionToken,
    });

    res.clearCookie(COOKIE_NAME, getSessionCookieOptions());

    return res.status(200).json({
      message: "Password changed successfully. Please Log in again.",
    });
  } catch (error) {
    if (error.message === "Current password is incorrect") {
      return res.status(400).json({ message: error.message });
    }
    next(error);
  }
}
