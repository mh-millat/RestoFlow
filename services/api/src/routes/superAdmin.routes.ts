import { Router } from "express";
import { Role } from "@prisma/client";
import bcrypt from "bcryptjs";
import { conflict, notFound } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createTenantAdminSchema,
  createTenantSchema,
} from "../schemas/tenant.schema.js";

const router = Router();

router.use(requireAuth, requireRole(Role.SUPER_ADMIN));

/**
 * POST /api/super-admin/tenants
 * Creates a new restaurant tenant and initializes its atomic ReceiptCounter.
 */
router.post("/tenants", validate(createTenantSchema), async (req, res, next) => {
  try {
    const { logo, name, hqAddress, subdomain, slogan, cutoffHour } = req.body;

    const existing = await prisma.tenant.findUnique({
      where: { subdomain },
      select: { id: true },
    });

    if (existing) {
      throw conflict(`A tenant with subdomain "${subdomain}" already exists`);
    }

    const tenant = await prisma.tenant.create({
      data: {
        logo,
        name,
        hqAddress,
        subdomain,
        slogan: slogan || null,
        cutoffHour,
      },
    });

    await prisma.receiptCounter.create({
      data: {
        tenantId: tenant.id,
        lastNumber: 1000,
      },
    });

    res.status(201).json({ tenant });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/super-admin/tenants
 * Lists all tenants with branch counts and ADMIN account summaries.
 */
router.get("/tenants", async (_req, res, next) => {
  try {
    const tenants = await prisma.tenant.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { branches: true },
        },
        users: {
          where: { role: Role.ADMIN },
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
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/super-admin/tenants/:tenantId/admin
 * Creates an ADMIN login for the specified tenant.
 */
router.post(
  "/tenants/:tenantId/admin",
  validate(createTenantAdminSchema),
  async (req, res, next) => {
    try {
      const tenantId = String(req.params.tenantId);
      const { email, password } = req.body;

      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { id: true },
      });

      if (!tenant) {
        throw notFound("Tenant not found");
      }

      const existingUser = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });

      if (existingUser) {
        throw conflict(`An account with email "${email}" already exists`);
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const admin = await prisma.user.create({
        data: {
          tenantId: tenant.id,
          branchId: null,
          email,
          passwordHash,
          role: Role.ADMIN,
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
    } catch (err) {
      next(err);
    }
  }
);

export default router;
