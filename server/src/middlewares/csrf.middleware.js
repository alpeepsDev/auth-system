import { verifyCsrf } from "../services/auth.service.js";

export async function requireCsrf(req, res, next) {
  try {
    const rawSessionToken = req.cookies[process.env.SESSION_COOKIE_NAME];
    const csrfToken = req.headers["x-csrf-token"];

    const valid = await verifyCsrf(rawSessionToken, csrfToken);

    console.log("[CSRF DEBUG] rawSessionToken present?", !!rawSessionToken, rawSessionToken?.slice(0, 10));
    console.log("[CSRF DEBUG] csrfToken header present?", !!csrfToken, csrfToken?.slice(0, 10));
    console.log("[CSRF DEBUG] verifyCsrf returned:", valid);

    if (!valid) {
      return res.status(403).json({ message: "Invalid CSRF token" });
    }

    next();
  } catch (error) {
    next(error);
  }
}
