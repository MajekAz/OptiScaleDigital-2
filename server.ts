import express from "express";
import type { NextFunction, Request, Response } from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import multer from "multer";
import cors from "cors";

const ROOT = process.cwd();
const PORT = Number(process.env.PORT) || 3000;
// Vite's development server exposes source files, so it only runs for `npm run dev`.
const isDev = process.argv.includes("--dev") && process.env.NODE_ENV !== "production";

const ALLOWED_ORIGINS = ["https://optiscaledigital.co.uk", "https://www.optiscaledigital.co.uk"];
const LOGO_DIR = path.resolve(ROOT, "public/images/logo");
const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_LOGO_BYTES, files: 1, fields: 5 },
});

// Small in-memory limiter: enough for a single-process site, no extra dependency.
function rateLimit(max: number, windowMs: number) {
  const hits = new Map<string, { count: number; resetAt: number }>();
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    if (hits.size > 5000) {
      for (const [key, value] of hits) if (value.resetAt <= now) hits.delete(key);
    }
    const key = req.ip || "unknown";
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;
    if (entry.count > max) {
      res.setHeader("Retry-After", String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ success: false, message: "Too many requests. Please try again later." });
    }
    next();
  };
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const expected = process.env.ADMIN_API_KEY || "";
  if (!expected) {
    return res.status(503).json({ success: false, message: "Admin access is not configured on this server." });
  }
  const digest = (value: string) => crypto.createHash("sha256").update(value).digest();
  if (!crypto.timingSafeEqual(digest(req.get("X-Admin-Key") || ""), digest(expected))) {
    return res.status(403).json({ success: false, message: "Unauthorized" });
  }
  next();
}

async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  // One reverse proxy in front, so rate limits use the visitor's address.
  app.set("trust proxy", 1);

  app.use((req, res, next) => {
    // Path only: query strings can carry personal data.
    console.log(`${req.method} ${req.path}`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    if (!isDev) {
      res.setHeader("X-Frame-Options", "SAMEORIGIN");
      res.setHeader("Strict-Transport-Security", "max-age=15552000");
    }
    next();
  });

  app.use("/api", cors({ origin: isDev ? true : ALLOWED_ORIGINS }), rateLimit(100, 15 * 60 * 1000));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/test", (req, res) => {
    res.json({ message: "API is working" });
  });

  app.post(
    "/api/v1/fix-logo-unique",
    rateLimit(10, 15 * 60 * 1000),
    requireAdmin,
    upload.single("logo"),
    async (req, res, next) => {
      try {
        if (!req.file) {
          return res.status(400).json({ success: false, message: "No file uploaded" });
        }
        if (!req.file.buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
          return res.status(400).json({ success: false, message: "Only PNG images are accepted" });
        }
        await fs.promises.mkdir(LOGO_DIR, { recursive: true });
        await fs.promises.writeFile(path.join(LOGO_DIR, "company-logo.png"), req.file.buffer);
        res.json({ success: true, message: "Logo updated successfully!" });
      } catch (err) {
        next(err);
      }
    }
  );

  app.get("/api/v1/fix-logo-unique", (req, res) => {
    res.json({ message: "This endpoint only accepts POST requests" });
  });

  app.use("/api/*", (req, res) => {
    res.status(404).json({ success: false, message: "API route not found" });
  });

  if (isDev) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({ server: { middlewareMode: true }, appType: "spa" });
    app.use(vite.middlewares);
  } else {
    // Uploaded logos live in public/, which is not rebuilt until the next deploy.
    app.use("/images/logo", express.static(LOGO_DIR));
    app.use(express.static(path.resolve(ROOT, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(ROOT, "dist/index.html"));
    });
  }

  // Must be registered last so it catches errors from every route above.
  app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    if (res.headersSent) return next(err);
    if (err instanceof multer.MulterError) {
      const tooLarge = err.code === "LIMIT_FILE_SIZE";
      return res.status(tooLarge ? 413 : 400).json({ success: false, message: tooLarge ? "File is too large (2 MB maximum)" : "Invalid upload" });
    }
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error("Server Error:", err);
    res.status(status).json({ success: false, message: status === 500 ? "Internal Server Error" : "Invalid request" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} (${isDev ? "development" : "production"})`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
