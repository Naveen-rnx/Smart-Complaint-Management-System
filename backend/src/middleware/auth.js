import { verifyToken } from "../utils/auth.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const user = verifyToken(token);

  if (!user) {
    return res.status(401).json({ message: "Authentication required." });
  }

  req.user = user;
  next();
}
