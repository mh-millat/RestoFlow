import { Router } from "express";
import { Role } from "@prisma/client";
import { forbidden, notFound } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import {
  requireAuth,
  requireRole,
  requireTenantScope,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createMenuItemSchema,
  updateMenuItemSchema,
} from "../schemas/menu.schema.js";

const router = Router();

router.use(requireAuth, requireTenantScope);

/**
 * GET /api/menu
 * Lists menu items for the tenant. Supports ?activeOnly=true and ?category=...
 */
router.get(
  "/",
  requireRole(Role.ADMIN, Role.COUNTER),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const activeOnly = req.query.activeOnly === "true";
      const category =
        typeof req.query.category === "string" && req.query.category.trim()
          ? req.query.category.trim()
          : undefined;

      const items = await prisma.menuItem.findMany({
        where: {
          tenantId,
          ...(activeOnly ? { isActive: true } : {}),
          ...(category ? { category } : {}),
        },
        orderBy: [{ category: "asc" }, { name: "asc" }],
      });

      res.json({ items });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/menu
 * Creates a menu item (ADMIN only).
 */
router.post(
  "/",
  requireRole(Role.ADMIN),
  validate(createMenuItemSchema),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const { name, category, basePrice, imageUrl, isActive } = req.body;

      const item = await prisma.menuItem.create({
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
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/menu/:itemId
 * Updates a menu item or toggles availability (ADMIN only).
 */
router.patch(
  "/:itemId",
  requireRole(Role.ADMIN),
  validate(updateMenuItemSchema),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const itemId = String(req.params.itemId);

      const existing = await prisma.menuItem.findUnique({
        where: { id: itemId },
      });

      if (!existing) {
        throw notFound("Menu item not found");
      }
      if (existing.tenantId !== tenantId) {
        throw forbidden("Cross-tenant menu access is forbidden");
      }

      const { name, category, basePrice, imageUrl, isActive } = req.body;

      const item = await prisma.menuItem.update({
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
    } catch (err) {
      next(err);
    }
  }
);

/**
 * DELETE /api/menu/:itemId
 * Deletes a menu item (ADMIN only). Past orders retain snapshots.
 */
router.delete(
  "/:itemId",
  requireRole(Role.ADMIN),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const itemId = String(req.params.itemId);

      const existing = await prisma.menuItem.findUnique({
        where: { id: itemId },
      });

      if (!existing) {
        throw notFound("Menu item not found");
      }
      if (existing.tenantId !== tenantId) {
        throw forbidden("Cross-tenant menu access is forbidden");
      }

      await prisma.menuItem.delete({
        where: { id: itemId },
      });

      res.json({ deleted: true, id: itemId });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
