"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UPLOADS_DIR = void 0;
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const errors_js_1 = require("../lib/errors.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const router = (0, express_1.Router)();
exports.UPLOADS_DIR = node_path_1.default.resolve(process.cwd(), "public", "uploads");
node_fs_1.default.mkdirSync(exports.UPLOADS_DIR, { recursive: true });
const ALLOWED_MIME = new Set([
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/gif",
    "image/svg+xml",
]);
const storage = multer_1.default.diskStorage({
    destination: (_req, _file, cb) => {
        node_fs_1.default.mkdirSync(exports.UPLOADS_DIR, { recursive: true });
        cb(null, exports.UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
        const ext = node_path_1.default.extname(file.originalname || "").toLowerCase() || ".png";
        const safeExt = /^[.a-z0-9]+$/.test(ext) ? ext : ".png";
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
        cb(null, `${unique}${safeExt}`);
    },
});
const upload = (0, multer_1.default)({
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
router.post("/", auth_middleware_js_1.requireAuth, upload.single("file"), (req, res, next) => {
    try {
        if (!req.file) {
            throw (0, errors_js_1.badRequest)("No image file uploaded (field name: file)");
        }
        const baseUrl = process.env.API_PUBLIC_URL?.replace(/\/$/, "") ||
            `${req.protocol}://${req.get("host")}`;
        res.status(201).json({
            url: `${baseUrl}/uploads/${req.file.filename}`,
            filename: req.file.filename,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=upload.routes.js.map