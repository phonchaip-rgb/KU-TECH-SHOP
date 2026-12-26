import jwt from "jsonwebtoken";
import database from "../services/database.js";

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  const token = req.cookies?.token || bearer;
  if (!token)
    return res.status(401).json({ message: "Authentication required" });
  try {
    const secret = process.env.SECRET_KEY;
    if (!secret)
      return res
        .status(500)
        .json({ message: "Server authentication is not configured" });
    req.user = jwt.verify(token, secret);
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired session" });
  }
}

export async function requireActiveMember(req, res, next) {
  try {
    const result = await database.query(
      'SELECT "memEmail", "memName", "dutyId", "memStatus" FROM members WHERE "memEmail"=$1',
      [req.user.memEmail],
    );
    if (!result.rowCount)
      return res.status(401).json({ message: "Member no longer exists" });
    if (result.rows[0].memStatus !== "active")
      return res.status(403).json({ message: "Account is suspended" });
    req.member = result.rows[0];
    return next();
  } catch (err) {
    return next(err);
  }
}

export function requireAdmin(req, res, next) {
  if (!req.member)
    return res
      .status(500)
      .json({
        message: "Active-member middleware must run before requireAdmin",
      });
  if (Number(req.member.dutyId) !== Number(process.env.ADMIN_DUTY_ID || 1)) {
    return res
      .status(403)
      .json({ message: "Administrator permission required" });
  }
  return next();
}

export const memberAuth = [authenticate, requireActiveMember];
export const adminAuth = [authenticate, requireActiveMember, requireAdmin];
