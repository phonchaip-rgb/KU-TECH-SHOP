import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import swaggerUI from "swagger-ui-express";
import yaml from "yaml";
import fs from "node:fs";
import path from "node:path";
import productRoute from "./routes/productRoute.js";
import memberRoute from "./routes/memberRoute.js";
import cartRoute from "./routes/cartRoute.js";
import database from "./services/database.js";

dotenv.config();
const app = express();
const port = Number(process.env.PORT || 3000);
const allowedOrigins = (
  process.env.CORS_ORIGINS ||
  "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173,http://localhost,http://127.0.0.1"
)
  .split(",")
  .map((x) => x.trim());
app.disable("x-powered-by");
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
      return cb(new Error("Origin is not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use("/img_pd", express.static(path.resolve("img_pd")));
app.use("/img_mem", express.static(path.resolve("img_mem")));
try {
  const specPath = path.resolve("services/swagger.yaml");
  const spec = yaml.parse(fs.readFileSync(specPath, "utf8"));
  app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(spec));
} catch (err) {
  console.error("Could not load Swagger document:", err.message);
}
app.get("/", (_req, res) =>
  res.json({
    message: "Technology E-Commerce API is running",
    docs: "/api-docs",
  }),
);
app.get("/health", async (_req, res) => {
  try {
    await database.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch {
    res.status(503).json({ status: "error", database: "disconnected" });
  }
});
app.use(productRoute);
app.use(memberRoute);
app.use(cartRoute);
app.use((req, res) =>
  res
    .status(404)
    .json({ message: "Endpoint not found", path: req.originalUrl }),
);
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  console.error("[API ERROR]", {
    method: req.method,
    path: req.originalUrl,
    message: err.message,
    code: err.code,
    detail: err.detail,
  });

  // แยกปัญหา CORS ออกจาก Internal Server Error
  if (err.message === "Origin is not allowed by CORS") {
    return res.status(403).json({
      message: err.message,
    });
  }

  const status = Number(err.status || err.statusCode) || 500;

  res.status(status).json({
    message:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err.message || "Internal server error",
  });
});
const server = app.listen(port, "0.0.0.0", () =>
  console.log(`API listening on port ${port}`),
);
async function shutdown() {
  server.close(() => {
    database.end().finally(() => process.exit(0));
  });
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
