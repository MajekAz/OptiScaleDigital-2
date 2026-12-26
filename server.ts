import express from "express";
import type { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import multer from "multer";
import cors from "cors";

const PORT = Number(process.env.PORT) || 3000;
const isDev =
  process.env.NODE_ENV === "development" ||
  process.env.npm_lifecycle_event === "dev";

const ALLOWED_ORIGINS = new Set<string>([
  "https://optiscaledigital.co.uk",
  "https://www.optiscaledigital.co.uk",
  ...(isDev
    ? [
        `http://localhost:${PORT}`,
        `http://127.0.0.1:${PORT}`,
      ]
    : []),
]);

// PNG signature magic bytes (8 bytes)
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const MAX_LOGO_BYTES = 2 * 1024 * 1024; // 2 MB

// Memory storage so untrusted files are validated before touching disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_LOGO_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase();
    if (file.mimetype !== "image/png" || ext !== ".png") {
      return cb(new Error("INVALID_FILE_TYPE"));
    }
    return cb(null, true);
  },
});

interface RateBucket {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateBucket>();

function createRateLimiter(bucketName: string, maxRequests: number, windowMs: number) {
  return (req: Request, res: Response, next: NextFunction) => {
    const now = Date.now();
    // Periodically bound map size against unbounded memory growth
    if (rateBuckets.size > 5000) {
      for (const [k, v] of rateBuckets) {
        if (v.resetAt <= now) {
          rateBuckets.delete(k);
        }
      }
    }

    const ip = req.ip || req.socket.remoteAddress || "unknown";
    const key = crypto.createHash("sha256").update(`${bucketName}|${ip}`).digest("hex");
    let entry = rateBuckets.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      rateBuckets.set(key, entry);
    }

    entry.count += 1;
    if (entry.count > maxRequests) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({
        success: false,
        message: "Too many requests. Please try again later.",
      });
    }
    return next();
  };
}

function verifyAdminKey(req: Request, res: Response, next: NextFunction) {
  const configuredKey = process.env.ADMIN_API_KEY || "";
  if (configuredKey.trim() === "") {
    return res.status(503).json({
      success: false,
      message: "Admin upload endpoint is disabled until ADMIN_API_KEY is configured on the server.",
    });
  }

  const provided = req.get("X-Admin-Key") || "";
  const expectedBuf = Buffer.from(configuredKey, "utf8");
  const providedBuf = Buffer.from(provided, "utf8");

  if (
    expectedBuf.length !== providedBuf.length ||
    !crypto.timingSafeEqual(expectedBuf, providedBuf)
  ) {
    return res.status(403).json({
      success: false,
      message: "Unauthorized",
    });
  }

  return next();
}

function isHttpsRequest(req: Request): boolean {
  if (req.secure) return true;
  const proto = req.get("x-forwarded-proto");
  return typeof proto === "string" && proto.split(",")[0].trim().toLowerCase() === "https";
}

function isSameHostOrigin(origin: string, req: Request): boolean {
  try {
    const parsed = new URL(origin);
    const host = (req.get("x-forwarded-host") || req.get("host") || "").split(",")[0].trim();
    return Boolean(host) && parsed.host === host;
  } catch {
    return false;
  }
}

async function startServer() {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", 1);

  // Baseline security headers for every response
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
    res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
    res.setHeader("X-Frame-Options", "DENY");
    if (!isDev || isHttpsRequest(req)) {
      res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
    next();
  });

  // Strict CORS allowlist (never wildcard '*' on authenticated or API endpoints)
  app.use(
    "/api",
    cors({
      origin: (origin, callback) => {
        if (!origin || ALLOWED_ORIGINS.has(origin)) {
          return callback(null, true);
        }
        return callback(new Error("CORS_NOT_ALLOWED"));
      },
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
      allowedHeaders: ["Content-Type", "X-Admin-Key", "X-CSRF-Token"],
      credentials: true,
    })
  );

  // Explicit same-origin check for browser requests using proxy/preview hostnames in dev
  app.use("/api", (err: unknown, req: Request, res: Response, next: NextFunction) => {
    if (err instanceof Error && err.message === "CORS_NOT_ALLOWED") {
      const origin = req.get("origin") || "";
      if (isDev && origin && isSameHostOrigin(origin, req)) {
        res.setHeader("Access-Control-Allow-Origin", origin);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Credentials", "true");
        res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Admin-Key, X-CSRF-Token");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        if (req.method === "OPTIONS") {
          return res.status(204).end();
        }
        return next();
      }
      return res.status(403).json({
        success: false,
        message: "Origin not permitted",
      });
    }
    return next(err);
  });

  app.use(express.json({ limit: "64kb" }));

  // Handle malformed JSON payloads generically without leaking parser internals
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && "body" in err) {
      return res.status(400).json({
        success: false,
        message: "Invalid JSON request body",
      });
    }
    return next(err);
  });

  // Never execute or expose PHP scripts through the Node.js server
  app.use((req: Request, res: Response, next: NextFunction) => {
    if (/\.php$/i.test(req.path)) {
      return res.status(501).json({
        success: false,
        phpBackendAvailable: false,
        message:
          "PHP backend endpoints are not available on this Node.js server. Deploy api/ to a PHP/MySQL host to enable server-side admin, blog CMS, and upload endpoints.",
      });
    }
    return next();
  });

  const apiLimiter = createRateLimiter("api_general", 60, 15 * 60 * 1000);
  const uploadLimiter = createRateLimiter("api_upload", 10, 15 * 60 * 1000);

  // Health/test endpoint
  app.get("/api/test", apiLimiter, (_req: Request, res: Response) => {
    res.json({ success: true, message: "API is working" });
  });

  // Dev-only release package downloads (never exposed in production)
  if (isDev) {
    const RELEASE_DOWNLOADS: Record<string, string> = {
      "optiscale-digital-source-v4.0.1-2026-12-25.zip": "optiscale-digital-source-v4.0.1-2026-12-25.zip",
      "optiscale-digital-hostinger-dist-v4.0.1-2026-12-25.zip": "optiscale-digital-hostinger-dist-v4.0.1-2026-12-25.zip",
      "optiscale-digital-php-backend-v4.0.1-2026-12-25.zip": "optiscale-digital-php-backend-v4.0.1-2026-12-25.zip",
    };

    const handleReleaseDownload = (req: Request, res: Response) => {
      const requested = String(req.params.filename || "");
      const safeFile = RELEASE_DOWNLOADS[requested];
      if (!safeFile) {
        return res.status(404).json({ success: false, message: "Release package not found" });
      }
      const releasesDir = path.resolve(process.cwd(), "releases");
      const filePath = path.resolve(releasesDir, safeFile);
      if (!filePath.startsWith(releasesDir + path.sep) || !fs.existsSync(filePath)) {
        return res.status(404).json({ success: false, message: "Release file missing on server" });
      }
      res.setHeader("Content-Type", "application/zip");
      res.setHeader("Content-Disposition", `attachment; filename="${safeFile}"`);
      res.setHeader("Cache-Control", "no-store");
      return res.sendFile(filePath);
    };

    app.get("/downloads/:filename", handleReleaseDownload);
    app.get("/api/downloads/:filename", handleReleaseDownload);

    app.get("/download-packages", (_req: Request, res: Response) => {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      res.setHeader("Cache-Control", "no-store");
      res.send(`<!DOCTYPE html>
<html lang="en-GB">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>OptiScale Digital V4.0.1 — Release Downloads</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; margin: 0; padding: 32px 16px; }
    .card { max-width: 720px; margin: 0 auto; background: #1e293b; border: 1px solid #334155; border-radius: 16px; padding: 28px; box-shadow: 0 20px 50px rgba(0,0,0,.35); }
    h1 { margin: 0 0 8px; font-size: 22px; }
    p { color: #cbd5e1; font-size: 14px; line-height: 1.5; margin: 0 0 20px; }
    .item { background: #0f172a; border: 1px solid #334155; border-radius: 12px; padding: 18px; margin-bottom: 14px; }
    .item h2 { margin: 0 0 6px; font-size: 16px; color: #fff; }
    .meta { font-size: 12px; color: #94a3b8; margin-bottom: 12px; word-break: break-all; }
    a.btn { display: inline-block; background: #2563eb; color: #fff; border-radius: 8px; padding: 10px 16px; font-size: 14px; font-weight: 600; text-decoration: none; margin-top: 4px; }
    a.btn:hover { background: #1d4ed8; }
    .btn-green { background: #059669; }
    .btn-purple { background: #7c3aed; }
  </style>
</head>
<body>
  <div class="card">
    <h1>OptiScale Digital V4.0.1 — Release Packages</h1>
    <p>Development-only download index. Zero real secrets included. Not served in production.</p>
    <div class="item">
      <h2>1. Hostinger Frontend Production ZIP</h2>
      <div class="meta">optiscale-digital-hostinger-dist-v4.0.1-2026-12-25.zip</div>
      <a class="btn btn-green" href="/api/downloads/optiscale-digital-hostinger-dist-v4.0.1-2026-12-25.zip" download>Download Frontend ZIP</a>
    </div>
    <div class="item">
      <h2>2. Secure PHP Backend Package ZIP</h2>
      <div class="meta">optiscale-digital-php-backend-v4.0.1-2026-12-25.zip</div>
      <a class="btn btn-purple" href="/api/downloads/optiscale-digital-php-backend-v4.0.1-2026-12-25.zip" download>Download Backend ZIP</a>
    </div>
    <div class="item">
      <h2>3. Complete Source Code &amp; Docs ZIP</h2>
      <div class="meta">optiscale-digital-source-v4.0.1-2026-12-25.zip</div>
      <a class="btn" href="/api/downloads/optiscale-digital-source-v4.0.1-2026-12-25.zip" download>Download Source ZIP</a>
    </div>
  </div>
</body>
</html>`);
    });
  }

  // Protected logo upload endpoint (ADMIN_API_KEY + PNG magic-bytes + 2 MB limit)
  app.post(
    "/api/v1/fix-logo-unique",
    uploadLimiter,
    verifyAdminKey,
    (req: Request, res: Response, next: NextFunction) => {
      upload.single("logo")(req, res, (err: unknown) => {
        if (err) {
          if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
              success: false,
              message: "Logo file must be 2 MB or smaller.",
            });
          }
          if (err instanceof Error && err.message === "INVALID_FILE_TYPE") {
            return res.status(400).json({
              success: false,
              message: "Only PNG image files are permitted.",
            });
          }
          return res.status(400).json({
            success: false,
            message: "Invalid upload request.",
          });
        }
        return next();
      });
    },
    (req: Request, res: Response) => {
      if (!req.file || !req.file.buffer) {
        return res.status(400).json({
          success: false,
          message: "No PNG logo file provided.",
        });
      }

      if (
        req.file.buffer.length < PNG_SIGNATURE.length ||
        !req.file.buffer.subarray(0, PNG_SIGNATURE.length).equals(PNG_SIGNATURE)
      ) {
        return res.status(400).json({
          success: false,
          message: "Uploaded file is not a valid PNG image.",
        });
      }

      const targetDir = path.resolve(process.cwd(), "public/images/logo");
      fs.mkdirSync(targetDir, { recursive: true });
      const targetPath = path.resolve(targetDir, "company-logo.png");
      if (!targetPath.startsWith(targetDir + path.sep)) {
        return res.status(400).json({ success: false, message: "Invalid upload destination." });
      }
      fs.writeFileSync(targetPath, req.file.buffer, { mode: 0o640 });

      return res.json({
        success: true,
        message: "Logo updated successfully!",
      });
    }
  );

  app.get("/api/v1/fix-logo-unique", apiLimiter, (_req: Request, res: Response) => {
    res.status(405).json({
      success: false,
      message: "This endpoint only accepts POST requests.",
    });
  });

  // Catch-all JSON 404 for unknown API routes
  app.use("/api", apiLimiter, (_req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: "API route not found.",
    });
  });

  // Static production serving vs explicit dev-only Vite middleware
  if (isDev) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), "dist");
    const indexHtml = path.resolve(distDir, "index.html");

    if (!fs.existsSync(indexHtml)) {
      console.error("Production build missing: run 'npm run build' before 'npm start'.");
      process.exit(1);
    }

    app.use(
      express.static(distDir, {
        dotfiles: "deny",
        index: false,
        setHeaders: (res, filePath) => {
          if (filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-cache");
          } else if (/-[A-Za-z0-9_-]{8}\.(css|js|mjs|woff2)$/i.test(path.basename(filePath))) {
            res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
          }
        },
      })
    );

    // Return real 404 for missing static assets instead of serving index.html
    app.use((req: Request, res: Response, next: NextFunction) => {
      if (
        req.path.startsWith("/assets/") ||
        req.path.startsWith("/images/") ||
        req.path.startsWith("/uploads/")
      ) {
        return res.status(404).json({ success: false, message: "Asset not found" });
      }
      return next();
    });

    app.get("*", (_req: Request, res: Response) => {
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile(indexHtml);
    });
  }

  // Generic error handler (never leaks stack traces or filesystem paths)
  app.use((_err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    console.error("[OptiScale Server] Unhandled request error");
    if (res.headersSent) return;
    res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running in ${isDev ? "development" : "production"} mode on port ${PORT}`);
  });
}

startServer().catch(() => {
  console.error("[OptiScale Server] Failed to start");
  process.exit(1);
});
