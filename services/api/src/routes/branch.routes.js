"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const errors_js_1 = require("../lib/errors.js");
const prisma_js_1 = require("../lib/prisma.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const branch_schema_js_1 = require("../schemas/branch.schema.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.requireAuth, auth_middleware_js_1.requireTenantScope);
/**
 * GET /api/branches
 * Lists branches belonging to the authenticated user's tenant.
 * Optional query: ?includeArchived=true
 */
router.get("/", (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN, client_1.Role.COUNTER), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const includeArchived = req.query.includeArchived === "true";
        const branches = await prisma_js_1.prisma.branch.findMany({
            where: {
                tenantId,
                ...(includeArchived ? {} : { isArchived: false }),
            },
            orderBy: { createdAt: "asc" },
        });
        res.json({ branches });
    }
    catch (err) {
        next(err);
    }
});
/**
 * POST /api/branches
 * Creates a new branch for the tenant (ADMIN only).
 */
router.post("/", (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN), (0, validate_middleware_js_1.validate)(branch_schema_js_1.createBranchSchema), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const { name, address, phone } = req.body;
        const branch = await prisma_js_1.prisma.branch.create({
            data: {
                tenantId,
                name,
                address: address || null,
                phone: phone || null,
            },
        });
        res.status(201).json({ branch });
    }
    catch (err) {
        next(err);
    }
});
/**
 * PATCH /api/branches/:branchId
 * Updates branch details (ADMIN only).
 */
router.patch("/:branchId", (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN), (0, validate_middleware_js_1.validate)(branch_schema_js_1.updateBranchSchema), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const branchId = String(req.params.branchId);
        const existing = await prisma_js_1.prisma.branch.findUnique({
            where: { id: branchId },
        });
        if (!existing) {
            throw (0, errors_js_1.notFound)("Branch not found");
        }
        if (existing.tenantId !== tenantId) {
            throw (0, errors_js_1.forbidden)("Cross-tenant branch access is forbidden");
        }
        const { name, address, phone } = req.body;
        const branch = await prisma_js_1.prisma.branch.update({
            where: { id: branchId },
            data: {
                ...(name !== undefined ? { name } : {}),
                ...(address !== undefined ? { address: address || null } : {}),
                ...(phone !== undefined ? { phone: phone || null } : {}),
            },
        });
        res.json({ branch });
    }
    catch (err) {
        next(err);
    }
});
/**
 * PATCH /api/branches/:branchId/archive
 * Toggles isArchived on a branch (never hard-deletes). ADMIN only.
 */
router.patch("/:branchId/archive", (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const branchId = String(req.params.branchId);
        const existing = await prisma_js_1.prisma.branch.findUnique({
            where: { id: branchId },
        });
        if (!existing) {
            throw (0, errors_js_1.notFound)("Branch not found");
        }
        if (existing.tenantId !== tenantId) {
            throw (0, errors_js_1.forbidden)("Cross-tenant branch access is forbidden");
        }
        const branch = await prisma_js_1.prisma.branch.update({
            where: { id: branchId },
            data: { isArchived: !existing.isArchived },
        });
        res.json({ branch });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=branch.routes.js.map