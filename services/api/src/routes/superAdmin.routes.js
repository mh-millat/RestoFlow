"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const errors_js_1 = require("../lib/errors.js");
const prisma_js_1 = require("../lib/prisma.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const tenant_schema_js_1 = require("../schemas/tenant.schema.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.requireAuth, (0, auth_middleware_js_1.requireRole)(client_1.Role.SUPER_ADMIN));
/**
 * POST /api/super-admin/tenants
 * Creates a new restaurant tenant and initializes its atomic ReceiptCounter.
 */
router.post("/tenants", (0, validate_middleware_js_1.validate)(tenant_schema_js_1.createTenantSchema), async (req, res, next) => {
    try {
        const { logo, name, hqAddress, subdomain, slogan, cutoffHour } = req.body;
        const existing = await prisma_js_1.prisma.tenant.findUnique({
            where: { subdomain },
            select: { id: true },
        });
        if (existing) {
            throw (0, errors_js_1.conflict)(`A tenant with subdomain "${subdomain}" already exists`);
        }
        const tenant = await prisma_js_1.prisma.tenant.create({
            data: {
                logo,
                name,
                hqAddress,
                subdomain,
                slogan: slogan || null,
                cutoffHour,
            },
        });
        await prisma_js_1.prisma.receiptCounter.create({
            data: {
                tenantId: tenant.id,
                lastNumber: 1000,
            },
        });
        res.status(201).json({ tenant });
    }
    catch (err) {
        next(err);
    }
});
/**
 * GET /api/super-admin/tenants
 * Lists all tenants with branch counts and ADMIN account summaries.
 */
router.get("/tenants", async (_req, res, next) => {
    try {
        const tenants = await prisma_js_1.prisma.tenant.findMany({
            orderBy: { createdAt: "desc" },
            include: {
                _count: {
                    select: { branches: true },
                },
                users: {
                    where: { role: client_1.Role.ADMIN },
                    select: {
                        id: true,
                        email: true,
                        isActive: true,
                        createdAt: true,
                    },
                    orderBy: { createdAt: "asc" },
                },
            },
        });
        res.json({
            tenants: tenants.map((t) => ({
                id: t.id,
                logo: t.logo,
                name: t.name,
                hqAddress: t.hqAddress,
                slogan: t.slogan,
                subdomain: t.subdomain,
                cutoffHour: t.cutoffHour,
                createdAt: t.createdAt,
                branchCount: t._count.branches,
                admins: t.users,
            })),
        });
    }
    catch (err) {
        next(err);
    }
});
/**
 * POST /api/super-admin/tenants/:tenantId/admin
 * Creates an ADMIN login for the specified tenant.
 */
router.post("/tenants/:tenantId/admin", (0, validate_middleware_js_1.validate)(tenant_schema_js_1.createTenantAdminSchema), async (req, res, next) => {
    try {
        const tenantId = String(req.params.tenantId);
        const { email, password } = req.body;
        const tenant = await prisma_js_1.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { id: true },
        });
        if (!tenant) {
            throw (0, errors_js_1.notFound)("Tenant not found");
        }
        const existingUser = await prisma_js_1.prisma.user.findUnique({
            where: { email },
            select: { id: true },
        });
        if (existingUser) {
            throw (0, errors_js_1.conflict)(`An account with email "${email}" already exists`);
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 12);
        const admin = await prisma_js_1.prisma.user.create({
            data: {
                tenantId: tenant.id,
                branchId: null,
                email,
                passwordHash,
                role: client_1.Role.ADMIN,
                isActive: true,
            },
            select: {
                id: true,
                email: true,
                role: true,
                tenantId: true,
                isActive: true,
                createdAt: true,
            },
        });
        res.status(201).json({ admin });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=superAdmin.routes.js.map