"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.conflict = exports.notFound = exports.forbidden = exports.unauthorized = exports.badRequest = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    code;
    details;
    constructor(statusCode, message, code = "APP_ERROR", details) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
        Object.setPrototypeOf(this, AppError.prototype);
    }
}
exports.AppError = AppError;
const badRequest = (message, details) => new AppError(400, message, "BAD_REQUEST", details);
exports.badRequest = badRequest;
const unauthorized = (message = "Authentication required") => new AppError(401, message, "UNAUTHORIZED");
exports.unauthorized = unauthorized;
const forbidden = (message = "Access denied") => new AppError(403, message, "FORBIDDEN");
exports.forbidden = forbidden;
const notFound = (message = "Resource not found") => new AppError(404, message, "NOT_FOUND");
exports.notFound = notFound;
const conflict = (message, details) => new AppError(409, message, "CONFLICT", details);
exports.conflict = conflict;
//# sourceMappingURL=errors.js.map