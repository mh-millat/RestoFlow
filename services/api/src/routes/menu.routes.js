"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const errors_js_1 = require("../lib/errors.js");
const prisma_js_1 = require("../lib/prisma.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const menu_schema_js_1 = require("../schemas/menu.schema.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.requireAuth, auth_middleware_js_1.requireTenantScope);
/**
 * GET /api/menu
 * Lists menu items for the tenant. Supports ?activeOnly=true and ?category=...
 */
router.get("/", (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN, client_1.Role.COUNTER), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const activeOnly = req.query.activeOnly === "true";
        const category = typeof req.query.category === "string" && req.query.category.trim()
            ? req.query.category.trim()
            : undefined;
        const items = await prisma_js_1.prisma.menuItem.findMany({
            where: {
                tenantId,
                ...(activeOnly ? { isActive: true } : {}),
                ...(category ? { category } : {}),
            },
            orderBy: [{ category: "asc" }, { name: "asc" }],
        });
        res.json({ items });
    }
    catch (err) {
        next(err);
    }
});
/**
 * POST /api/menu
 * Creates a menu item (ADMIN only).
 */
router.post("/", (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN), (0, validate_middleware_js_1.validate)(menu_schema_js_1.createMenuItemSchema), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const { name, category, basePrice, imageUrl, isActive } = req.body;
        const item = await prisma_js_1.prisma.menuItem.create({
            data: {
                tenantId,
                name,
                category,
                basePrice,
                imageUrl: imageUrl || null,
                isActive,
            },
        });
        res.status(201).json({ item });
    }
    catch (err) {
        next(err);
    }
});
/**
 * PATCH /api/menu/:itemId
 * Updates a menu item or toggles availability (ADMIN only).
 */
router.patch("/:itemId", (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN), (0, validate_middleware_js_1.validate)(menu_schema_js_1.updateMenuItemSchema), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const itemId = String(req.params.itemId);
        const existing = await prisma_js_1.prisma.menuItem.findUnique({
            where: { id: itemId },
        });
        if (!existing) {
            throw (0, errors_js_1.notFound)("Menu item not found");
        }
        if (existing.tenantId !== tenantId) {
            throw (0, errors_js_1.forbidden)("Cross-tenant menu access is forbidden");
        }
        const { name, category, basePrice, imageUrl, isActive } = req.body;
        const item = await prisma_js_1.prisma.menuItem.update({
            where: { id: itemId },
            data: {
                ...(name !== undefined ? { name } : {}),
                ...(category !== undefined ? { category } : {}),
                ...(basePrice !== undefined ? { basePrice } : {}),
                ...(imageUrl !== undefined ? { imageUrl: imageUrl || null } : {}),
                ...(isActive !== undefined ? { isActive } : {}),
            },
        });
        res.json({ item });
    }
    catch (err) {
        next(err);
    }
});
/**
 * DELETE /api/menu/:itemId
 * Deletes a menu item (ADMIN only). Past orders retain snapshots.
 */
router.delete("/:itemId", (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const itemId = String(req.params.itemId);
        const existing = await prisma_js_1.prisma.menuItem.findUnique({
            where: { id: itemId },
        });
        if (!existing) {
            throw (0, errors_js_1.notFound)("Menu item not found");
        }
        if (existing.tenantId !== tenantId) {
            throw (0, errors_js_1.forbidden)("Cross-tenant menu access is forbidden");
        }
        await prisma_js_1.prisma.menuItem.delete({
            where: { id: itemId },
        });
        res.json({ deleted: true, id: itemId });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=menu.routes.js.map