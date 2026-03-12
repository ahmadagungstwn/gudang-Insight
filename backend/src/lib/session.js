import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../auth.js";

export async function getSessionFromRequest(req) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });

  return session || null;
}

export async function requireSession(req, res, next) {
  try {
    const authSession = await getSessionFromRequest(req);

    if (!authSession?.session || !authSession?.user) {
      return res.status(401).json({
        error: {
          message: "Autentikasi dibutuhkan untuk mengakses resource ini.",
          status: 401,
        },
      });
    }

    req.auth = authSession;
    return next();
  } catch (error) {
    return next(error);
  }
}
