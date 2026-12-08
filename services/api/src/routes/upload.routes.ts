import fs from "node:fs";
import path from "node:path";
import { Router } from "express";
import multer from "multer";
import { badRequest } from "../lib/errors.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

export const UPLOADS_DIR = path.resolve(process.cwd(), "public", "uploads");
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || "").toLowerCase() || ".png";
    const safeExt = /^[.a-z0-9]+$/.test(ext) ? ext : ".png";
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${unique}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 4 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      cb(new Error("Only PNG, JPG, WEBP, GIF, or SVG images are allowed"));
      return;
    }
    cb(null, true);
  },
});

/**
 * POST /api/uploads
 * Direct multipart image upload fallback/primary endpoint saving to public/uploads.
 */
router.post("/", requireAuth, upload.single("file"), (req, res, next) => {
  try {
    if (!req.file) {
      throw badRequest("No image file uploaded (field name: file)");
    }

    const baseUrl =
      process.env.API_PUBLIC_URL?.replace(/\/$/, "") ||
      `${req.protocol}://${req.get("host")}`;

    res.status(201).json({
      url: `${baseUrl}/uploads/${req.file.filename}`,
      filename: req.file.filename,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
