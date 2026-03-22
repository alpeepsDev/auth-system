import { getSessionByRawToken } from "../services/auth.service.js";

export async function requireAuth(req, res, next) {
  try {
    const rawSessionToken = req.cookies[process.env.SESSION_COOKIE_NAME];

    const session = await getSessionByRawToken(rawSessionToken);

    if (!session) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    req.user = session.user;
    req.session = session;
    req.rawSessionToken = rawSessionToken;

    next();
  } catch (error) {
    next(error);
  }
}
