"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const errors_js_1 = require("../lib/errors.js");
const jwt_js_1 = require("../lib/jwt.js");
const prisma_js_1 = require("../lib/prisma.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const auth_schema_js_1 = require("../schemas/auth.schema.js");
const router = (0, express_1.Router)();
/**
 * POST /api/auth/login
 * Authenticates SUPER_ADMIN, ADMIN, or COUNTER users and returns a signed JWT.
 */
router.post("/login", (0, validate_middleware_js_1.validate)(auth_schema_js_1.loginSchema), async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const user = await prisma_js_1.prisma.user.findUnique({
            where: { email },
            include: {
                staffProfile: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        designation: true,
                        type: true,
                    },
                },
                tenant: {
                    select: {
                        id: true,
                        name: true,
                        logo: true,
                        hqAddress: true,
                        slogan: true,
                        subdomain: true,
                        cutoffHour: true,
                    },
                },
                branch: {
                    select: {
                        id: true,
                        name: true,
                        address: true,
                        phone: true,
                        isArchived: true,
                    },
                },
            },
        });
        if (!user) {
            throw (0, errors_js_1.unauthorized)("Invalid email or password");
        }
        if (!user.isActive) {
            throw (0, errors_js_1.forbidden)("Account is inactive or login access has been revoked");
        }
        const passwordMatches = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!passwordMatches) {
            throw (0, errors_js_1.unauthorized)("Invalid email or password");
        }
        const token = (0, jwt_js_1.signToken)({
            userId: user.id,
            role: user.role,
            tenantId: user.tenantId,
            branchId: user.branchId,
        });
        res.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                tenantId: user.tenantId,
                branchId: user.branchId,
                staffProfile: user.staffProfile,
                tenant: user.tenant,
                branch: user.branch,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
/**
 * GET /api/auth/me
 * Returns the authenticated user's profile and tenant/branch context.
 */
router.get("/me", auth_middleware_js_1.requireAuth, async (req, res, next) => {
    try {
        const user = await prisma_js_1.prisma.user.findUnique({
            where: { id: req.user.userId },
            select: {
                id: true,
                email: true,
                role: true,
                tenantId: true,
                branchId: true,
                isActive: true,
                staffProfile: {
                    select: {
                        id: true,
                        name: true,
                        avatarUrl: true,
                        designation: true,
                        type: true,
                    },
                },
                tenant: {
                    select: {
                        id: true,
                        name: true,
                        logo: true,
                        hqAddress: true,
                        slogan: true,
                        subdomain: true,
                        cutoffHour: true,
                    },
                },
                branch: {
                    select: {
                        id: true,
                        name: true,
                        address: true,
                        phone: true,
                        isArchived: true,
                    },
                },
            },
        });
        if (!user) {
            throw (0, errors_js_1.unauthorized)("User not found");
        }
        res.json({ user });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=auth.routes.js.map