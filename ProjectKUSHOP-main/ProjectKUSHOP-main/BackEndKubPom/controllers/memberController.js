import database from "../services/database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import multer from "multer";
import path from "node:path";
import fs from "node:fs";

const memberDir = path.resolve("img_mem");
fs.mkdirSync(memberDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, memberDir),
    filename: (req, file, cb) => {
      const email = String(req.body.memEmail || req.user?.memEmail || "member")
        .toLowerCase()
        .replace(/[^a-z0-9@._-]/g, "_");
      cb(
        null,
        `${email}-${Date.now()}${path.extname(file.originalname).toLowerCase()}`,
      );
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) =>
    cb(null, ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)),
}).single("file");
const safeMember = `SELECT m."memEmail",m."memName",m."dutyId",d."dutyName",m."memStatus",m."memImage",m."createdAt",m."updatedAt" FROM members m LEFT JOIN duties d ON d."dutyId"=m."dutyId"`;

export async function postMember(req, res, next) {
  try {
    const email = String(req.body.memEmail || "")
      .trim()
      .toLowerCase();
    const name = String(req.body.memName || "").trim();
    const password = String(req.body.password || "");
    if (!email || !name || password.length < 8)
      return res
        .status(422)
        .json({
          regist: false,
          message:
            "Email, name and password (at least 8 characters) are required",
        });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return res
        .status(422)
        .json({ regist: false, message: "Invalid email address" });
    const hash = await bcrypt.hash(password, 12);
    const r = await database.query(
      `INSERT INTO members ("memEmail","memName","memHash","dutyId","memStatus") VALUES ($1,$2,$3,2,'active') RETURNING "memEmail","memName","dutyId","memStatus","createdAt"`,
      [email, name, hash],
    );
    return res
      .status(201)
      .json({
        regist: true,
        message: "Registration successful",
        member: r.rows[0],
      });
  } catch (err) {
    if (err.code === "23505")
      return res
        .status(409)
        .json({ regist: false, message: "Email is already registered" });
    next(err);
  }
}

export async function loginMember(req, res, next) {
  try {
    const email = String(req.body.loginName || req.body.memEmail || "")
      .trim()
      .toLowerCase();
    const password = String(req.body.password || "");
    if (!email || !password)
      return res
        .status(422)
        .json({ login: false, message: "Email and password are required" });
    const r = await database.query(
      `SELECT "memEmail","memName","memHash","dutyId","memStatus" FROM members WHERE "memEmail"=$1`,
      [email],
    );
    if (!r.rowCount)
      return res
        .status(401)
        .json({ login: false, message: "Invalid email or password" });
    const m = r.rows[0];
    if (m.memStatus !== "active")
      return res
        .status(403)
        .json({ login: false, message: "Account is suspended" });
    if (!(await bcrypt.compare(password, m.memHash)))
      return res
        .status(401)
        .json({ login: false, message: "Invalid email or password" });
    if (!process.env.SECRET_KEY)
      return res
        .status(500)
        .json({ login: false, message: "SECRET_KEY is not configured" });
    const token = jwt.sign(
      { memEmail: m.memEmail, memName: m.memName, dutyId: m.dutyId },
      process.env.SECRET_KEY,
      { expiresIn: "2h" },
    );
    res.cookie("token", token, {
      maxAge: 7200000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });
    return res.json({
      login: true,
      message: "Login successful",
      member: { memEmail: m.memEmail, memName: m.memName, dutyId: m.dutyId },
    });
  } catch (err) {
    next(err);
  }
}

export async function getMember(req, res, next) {
  const token =
    req.cookies?.token ||
    (req.headers.authorization?.startsWith("Bearer ")
      ? req.headers.authorization.slice(7)
      : null);
  if (!token)
    return res.status(401).json({ login: false, message: "Not logged in" });
  try {
    const payload = jwt.verify(token, process.env.SECRET_KEY);
    const r = await database.query(`${safeMember} WHERE m."memEmail"=$1`, [
      payload.memEmail,
    ]);
    if (!r.rowCount || r.rows[0].memStatus !== "active")
      return res
        .status(401)
        .json({ login: false, message: "Session is no longer valid" });
    return res.json({ ...r.rows[0], login: true });
  } catch {
    return res
      .status(401)
      .json({ login: false, message: "Invalid or expired session" });
  }
}
export async function logoutMember(_req, res) {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
  return res.json({ login: false, message: "Logged out" });
}

export async function updateMyProfile(req, res, next) {
  try {
    const name = String(req.body.memName || "").trim();
    if (!name) return res.status(422).json({ message: "memName is required" });
    const r = await database.query(
      `UPDATE members SET "memName"=$1,"updatedAt"=NOW() WHERE "memEmail"=$2 RETURNING "memEmail","memName","dutyId","memStatus","memImage","updatedAt"`,
      [name, req.member.memEmail],
    );
    return res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
}
export async function changePassword(req, res, next) {
  try {
    const oldPassword = String(req.body.currentPassword || "");
    const newPassword = String(req.body.newPassword || "");
    if (newPassword.length < 8)
      return res
        .status(422)
        .json({ message: "New password must contain at least 8 characters" });
    const r = await database.query(
      'SELECT "memHash" FROM members WHERE "memEmail"=$1',
      [req.member.memEmail],
    );
    if (!r.rowCount || !(await bcrypt.compare(oldPassword, r.rows[0].memHash)))
      return res.status(400).json({ message: "Current password is incorrect" });
    const hash = await bcrypt.hash(newPassword, 12);
    await database.query(
      'UPDATE members SET "memHash"=$1,"updatedAt"=NOW() WHERE "memEmail"=$2',
      [hash, req.member.memEmail],
    );
    return res.json({ message: "Password changed successfully" });
  } catch (err) {
    next(err);
  }
}
export function uploadMember(req, res, next) {
  upload(req, res, async (err) => {
    if (err) return res.status(400).json({ message: err.message });
    if (!req.file)
      return res
        .status(400)
        .json({ message: 'Upload JPG, PNG or WEBP using field "file"' });
    try {
      const email =
        req.member?.memEmail || String(req.body.memEmail || "").toLowerCase();
      if (!email)
        return res.status(422).json({ message: "Member email is required" });
      const r = await database.query(
        'UPDATE members SET "memImage"=$1,"updatedAt"=NOW() WHERE "memEmail"=$2 RETURNING "memEmail","memImage"',
        [`/img_mem/${req.file.filename}`, email],
      );
      if (!r.rowCount)
        return res.status(404).json({ message: "Member not found" });
      return res.json({ message: "Profile image updated", member: r.rows[0] });
    } catch (e) {
      next(e);
    }
  });
}
export async function listMembers(req, res, next) {
  try {
    const q = String(req.query.search || "").slice(0, 100);
    const r = await database.query(
      `${safeMember} WHERE ($1='' OR m."memEmail" ILIKE $2 OR m."memName" ILIKE $2) ORDER BY m."createdAt" DESC`,
      [q, `%${q}%`],
    );
    res.json(r.rows);
  } catch (err) {
    next(err);
  }
}
export async function setMemberStatus(req, res, next) {
  try {
    const status = String(req.body.memStatus || "");
    if (!["active", "suspended"].includes(status))
      return res
        .status(422)
        .json({ message: "memStatus must be active or suspended" });
    if (
      req.params.email.toLowerCase() === req.member.memEmail.toLowerCase() &&
      status === "suspended"
    )
      return res
        .status(400)
        .json({ message: "You cannot suspend your own account" });
    const r = await database.query(
      `UPDATE members SET "memStatus"=$1,"updatedAt"=NOW() WHERE "memEmail"=$2 RETURNING "memEmail","memName","dutyId","memStatus"`,
      [status, req.params.email.toLowerCase()],
    );
    if (!r.rowCount)
      return res.status(404).json({ message: "Member not found" });
    res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
}
export async function setMemberRole(req, res, next) {
  try {
    const dutyId = Number(req.body.dutyId);
    if (![1, 2].includes(dutyId))
      return res
        .status(422)
        .json({ message: "dutyId must be 1 (Admin) or 2 (Member)" });
    if (
      req.params.email.toLowerCase() === req.member.memEmail.toLowerCase() &&
      dutyId !== 1
    )
      return res
        .status(400)
        .json({ message: "You cannot remove your own administrator role" });
    const r = await database.query(
      `UPDATE members SET "dutyId"=$1,"updatedAt"=NOW() WHERE "memEmail"=$2 RETURNING "memEmail","memName","dutyId","memStatus"`,
      [dutyId, req.params.email.toLowerCase()],
    );
    if (!r.rowCount)
      return res.status(404).json({ message: "Member not found" });
    res.json(r.rows[0]);
  } catch (err) {
    next(err);
  }
}
