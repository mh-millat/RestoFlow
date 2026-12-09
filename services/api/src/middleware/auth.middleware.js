"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.requireRole = requireRole;
exports.requireTenantScope = requireTenantScope;
exports.requireBranchScope = requireBranchScope;
const client_1 = require("@prisma/client");
const errors_js_1 = require("../lib/errors.js");
const jwt_js_1 = require("../lib/jwt.js");
const prisma_js_1 = require("../lib/prisma.js");
/**
 * Verifies the Bearer JWT, ensures the user exists and is still active,
 * and attaches `req.user` to the request.
 */
async function requireAuth(req, _res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw (0, errors_js_1.unauthorized)("Missing or invalid Authorization header");
        }
        const token = authHeader.slice("Bearer ".length).trim();
        if (!token) {
            throw (0, errors_js_1.unauthorized)("Missing authentication token");
        }
        const payload = (0, jwt_js_1.verifyToken)(token);
        const user = await prisma_js_1.prisma.user.findUnique({
            where: { id: payload.userId },
            select: {
                id: true,
                email: true,
                role: true,
                tenantId: true,
                branchId: true,
                isActive: true,
            },
        });
        if (!user) {
            throw (0, errors_js_1.unauthorized)("User account no longer exists");
        }
        if (!user.isActive) {
            throw (0, errors_js_1.forbidden)("Account is inactive or login access has been revoked");
        }
        req.user = {
            userId: user.id,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
            branchId: user.branchId,
        };
        next();
    }
    catch (err) {
        next(err);
    }
}
/**
 * Restricts route access to users with one of the specified roles.
 */
function requireRole(...allowedRoles) {
    return (req, _res, next) => {
        if (!req.user) {
            next((0, errors_js_1.unauthorized)());
            return;
        }
        if (!allowedRoles.includes(req.user.role)) {
            next((0, errors_js_1.forbidden)("You do not have permission to perform this action"));
            return;
        }
        next();
    };
}
/**
 * Ensures tenant-bound users (ADMIN, COUNTER) have a valid tenantId and cannot
 * access resources belonging to another tenant via params, query, body, or x-tenant-id header.
 */
function requireTenantScope(req, _res, next) {
    if (!req.user) {
        next((0, errors_js_1.unauthorized)());
        return;
    }
    if (req.user.role === client_1.Role.SUPER_ADMIN) {
        next();
        return;
    }
    if (!req.user.tenantId) {
        next((0, errors_js_1.forbidden)("User is not associated with any tenant"));
        return;
    }
    const candidateTenantIds = [
        req.params?.tenantId,
        typeof req.query?.tenantId === "string" ? req.query.tenantId : undefined,
        typeof req.body?.tenantId === "string" ? req.body.tenantId : undefined,
        typeof req.headers["x-tenant-id"] === "string"
            ? req.headers["x-tenant-id"]
            : undefined,
    ].filter((v) => Boolean(v));
    for (const candidate of candidateTenantIds) {
        if (candidate !== req.user.tenantId) {
            next((0, errors_js_1.forbidden)("Cross-tenant access is forbidden"));
            return;
        }
    }
    next();
}
/**
 * Ensures COUNTER staff can only access resources within their assigned branchId.
 * ADMIN users are allowed across branches within their tenant (verified per-resource).
 */
function requireBranchScope(req, _res, next) {
    if (!req.user) {
        next((0, errors_js_1.unauthorized)());
        return;
    }
    if (req.user.role === client_1.Role.SUPER_ADMIN || req.user.role === client_1.Role.ADMIN) {
        next();
        return;
    }
    if (!req.user.branchId) {
        next((0, errors_js_1.forbidden)("Counter user is not assigned to any branch"));
        return;
    }
    const candidateBranchIds = [
        req.params?.branchId,
        typeof req.query?.branchId === "string" ? req.query.branchId : undefined,
        typeof req.body?.branchId === "string" ? req.body.branchId : undefined,
    ].filter((v) => Boolean(v));
    for (const candidate of candidateBranchIds) {
        if (candidate !== req.user.branchId) {
            next((0, errors_js_1.forbidden)("Cross-branch access is forbidden for COUNTER staff"));
            return;
        }
    }
    next();
}
//# sourceMappingURL=auth.middleware.js.map