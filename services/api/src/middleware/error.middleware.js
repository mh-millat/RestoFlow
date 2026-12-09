"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
const errors_js_1 = require("../lib/errors.js");
function errorHandler(err, _req, res, _next) {
    if (err instanceof errors_js_1.AppError) {
        res.status(err.statusCode).json({
            error: {
                code: err.code,
                message: err.message,
                ...(err.details !== undefined ? { details: err.details } : {}),
            },
        });
        return;
    }
    if (err instanceof zod_1.ZodError) {
        res.status(400).json({
            error: {
                code: "VALIDATION_ERROR",
                message: "Request validation failed",
                details: err.issues.map((issue) => ({
                    path: issue.path.join("."),
                    message: issue.message,
                })),
            },
        });
        return;
    }
    if (err instanceof client_1.Prisma.PrismaClientKnownRequestError) {
        if (err.code === "P2002") {
            res.status(409).json({
                error: {
                    code: "CONFLICT",
                    message: "A record with this unique value already exists",
                    details: err.meta,
                },
            });
            return;
        }
        if (err.code === "P2025") {
            res.status(404).json({
                error: {
                    code: "NOT_FOUND",
                    message: "Requested record was not found",
                },
            });
            return;
        }
        if (err.code === "P2023") {
            res.status(400).json({
                error: {
                    code: "INVALID_ID",
                    message: "Malformed identifier format",
                },
            });
            return;
        }
    }
    console.error("Unhandled error:", err);
    res.status(500).json({
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occurred",
        },
    });
}
//# sourceMappingURL=error.middleware.js.map