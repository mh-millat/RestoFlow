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
  createBranchSchema,
  updateBranchSchema,
} from "../schemas/branch.schema.js";

const router = Router();

router.use(requireAuth, requireTenantScope);

/**
 * GET /api/branches
 * Lists branches belonging to the authenticated user's tenant.
 * Optional query: ?includeArchived=true
 */
router.get(
  "/",
  requireRole(Role.ADMIN, Role.COUNTER),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const includeArchived = req.query.includeArchived === "true";

      const branches = await prisma.branch.findMany({
        where: {
          tenantId,
          ...(includeArchived ? {} : { isArchived: false }),
        },
        orderBy: { createdAt: "asc" },
      });

      res.json({ branches });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * POST /api/branches
 * Creates a new branch for the tenant (ADMIN only).
 */
router.post(
  "/",
  requireRole(Role.ADMIN),
  validate(createBranchSchema),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const { name, address, phone } = req.body;

      const branch = await prisma.branch.create({
        data: {
          tenantId,
          name,
          address: address || null,
          phone: phone || null,
        },
      });

      res.status(201).json({ branch });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/branches/:branchId
 * Updates branch details (ADMIN only).
 */
router.patch(
  "/:branchId",
  requireRole(Role.ADMIN),
  validate(updateBranchSchema),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const branchId = String(req.params.branchId);

      const existing = await prisma.branch.findUnique({
        where: { id: branchId },
      });

      if (!existing) {
        throw notFound("Branch not found");
      }
      if (existing.tenantId !== tenantId) {
        throw forbidden("Cross-tenant branch access is forbidden");
      }

      const { name, address, phone } = req.body;

      const branch = await prisma.branch.update({
        where: { id: branchId },
        data: {
          ...(name !== undefined ? { name } : {}),
          ...(address !== undefined ? { address: address || null } : {}),
          ...(phone !== undefined ? { phone: phone || null } : {}),
        },
      });

      res.json({ branch });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/branches/:branchId/archive
 * Toggles isArchived on a branch (never hard-deletes). ADMIN only.
 */
router.patch(
  "/:branchId/archive",
  requireRole(Role.ADMIN),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const branchId = String(req.params.branchId);

      const existing = await prisma.branch.findUnique({
        where: { id: branchId },
      });

      if (!existing) {
        throw notFound("Branch not found");
      }
      if (existing.tenantId !== tenantId) {
        throw forbidden("Cross-tenant branch access is forbidden");
      }

      const branch = await prisma.branch.update({
        where: { id: branchId },
        data: { isArchived: !existing.isArchived },
      });

      res.json({ branch });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
