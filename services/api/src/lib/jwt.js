"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signToken = signToken;
exports.verifyToken = verifyToken;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const client_1 = require("@prisma/client");
const errors_js_1 = require("./errors.js");
function getJwtSecret() {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error("JWT_SECRET environment variable is not configured");
    }
    return secret;
}
function signToken(payload) {
    const expiresIn = (process.env.JWT_EXPIRES_IN ?? "7d");
    return jsonwebtoken_1.default.sign(payload, getJwtSecret(), { expiresIn });
}
function verifyToken(token) {
    try {
        const decoded = jsonwebtoken_1.default.verify(token, getJwtSecret());
        if (!decoded?.userId || !decoded?.role) {
            throw (0, errors_js_1.unauthorized)("Invalid token payload");
        }
        return {
            userId: decoded.userId,
            role: decoded.role,
            tenantId: decoded.tenantId ?? null,
            branchId: decoded.branchId ?? null,
        };
    }
    catch {
        throw (0, errors_js_1.unauthorized)("Invalid or expired token");
    }
}
//# sourceMappingURL=jwt.js.map