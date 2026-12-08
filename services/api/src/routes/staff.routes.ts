import { Router } from "express";
import { Role, StaffType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { badRequest, conflict, forbidden, notFound } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import {
  requireAuth,
  requireRole,
  requireTenantScope,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createStaffSchema,
  updateStaffSchema,
} from "../schemas/staff.schema.js";

const router = Router();

router.use(requireAuth, requireRole(Role.ADMIN), requireTenantScope);

const staffInclude = {
  branch: {
    select: {
      id: true,
      name: true,
      isArchived: true,
    },
  },
  user: {
    select: {
      id: true,
      email: true,
      role: true,
      isActive: true,
    },
  },
} as const;

/**
 * GET /api/staff
 * Lists all StaffProfile records for the tenant, filterable by branchId and type.
 */
router.get("/", async (req, res, next) => {
  try {
    const tenantId = req.user!.tenantId!;
    const branchId =
      typeof req.query.branchId === "string" && req.query.branchId
        ? req.query.branchId
        : undefined;
    const type =
      req.query.type === StaffType.COUNTER || req.query.type === StaffType.GENERAL
        ? (req.query.type as StaffType)
        : undefined;

    const staff = await prisma.staffProfile.findMany({
      where: {
        tenantId,
        ...(branchId ? { branchId } : {}),
        ...(type ? { type } : {}),
      },
      include: staffInclude,
      orderBy: { createdAt: "desc" },
    });

    res.json({ staff });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/staff
 * Creates a COUNTER (with User login) or GENERAL (profile only) staff member.
 */
router.post("/", validate(createStaffSchema), async (req, res, next) => {
  try {
    const tenantId = req.user!.tenantId!;
    const {
      branchId,
      type,
      avatarUrl,
      name,
      phone,
      homeAddress,
      designation,
      notes,
      email,
      password,
    } = req.body;

    const branch = await prisma.branch.findUnique({
      where: { id: branchId },
    });
    if (!branch) {
      throw notFound("Target branch not found");
    }
    if (branch.tenantId !== tenantId) {
      throw forbidden("Cannot assign staff to another tenant's branch");
    }
    if (branch.isArchived) {
      throw badRequest("Cannot assign new staff to an archived branch");
    }

    let createdUserId: string | undefined;

    if (type === StaffType.COUNTER) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
      });
      if (existingUser) {
        throw conflict(`An account with email "${email}" already exists`);
      }

      const passwordHash = await bcrypt.hash(password, 12);
      const user = await prisma.user.create({
        data: {
          tenantId,
          branchId,
          email,
          passwordHash,
          role: Role.COUNTER,
          isActive: true,
        },
      });
      createdUserId = user.id;
    }

    const staff = await prisma.staffProfile.create({
      data: {
        tenantId,
        branchId,
        ...(createdUserId ? { userId: createdUserId } : {}),
        type,
        avatarUrl: avatarUrl || null,
        name,
        phone,
        homeAddress: homeAddress || null,
        designation: designation || null,
        notes: notes || null,
      },
      include: staffInclude,
    });

    res.status(201).json({ staff });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/staff/:staffId
 * Updates profile fields, handles branch transfers without rewriting past orders,
 * and handles promotion (GENERAL -> COUNTER) or demotion (COUNTER -> GENERAL).
 */
router.patch("/:staffId", validate(updateStaffSchema), async (req, res, next) => {
  try {
    const tenantId = req.user!.tenantId!;
    const staffId = String(req.params.staffId);

    const existing = await prisma.staffProfile.findUnique({
      where: { id: staffId },
      include: { user: true },
    });

    if (!existing) {
      throw notFound("Staff profile not found");
    }
    if (existing.tenantId !== tenantId) {
      throw forbidden("Cross-tenant staff access is forbidden");
    }

    const {
      branchId,
      type,
      avatarUrl,
      name,
      phone,
      homeAddress,
      designation,
      notes,
      isActive,
      email,
      password,
    } = req.body;

    const targetBranchId = branchId ?? existing.branchId;
    if (branchId && branchId !== existing.branchId) {
      const targetBranch = await prisma.branch.findUnique({
        where: { id: branchId },
      });
      if (!targetBranch) {
        throw notFound("Target branch not found");
      }
      if (targetBranch.tenantId !== tenantId) {
        throw forbidden("Cannot transfer staff to another tenant's branch");
      }
      if (targetBranch.isArchived) {
        throw badRequest("Cannot transfer staff to an archived branch");
      }
    }

    const targetType: StaffType = type ?? existing.type;
    let linkedUserId: string | undefined = existing.userId ?? undefined;

    if (targetType === StaffType.COUNTER) {
      if (existing.userId && existing.user) {
        // Reactivate if previously demoted, update branchId, and optionally update password/email
        const userUpdate: {
          isActive: boolean;
          branchId: string;
          email?: string;
          passwordHash?: string;
        } = {
          isActive: isActive ?? true,
          branchId: targetBranchId,
        };

        if (email && email !== existing.user.email) {
          const emailTaken = await prisma.user.findUnique({
            where: { email },
            select: { id: true },
          });
          if (emailTaken) {
            throw conflict(`An account with email "${email}" already exists`);
          }
          userUpdate.email = email;
        }

        if (password) {
          userUpdate.passwordHash = await bcrypt.hash(password, 12);
        }

        await prisma.user.update({
          where: { id: existing.userId },
          data: userUpdate,
        });
      } else {
        // Promoting GENERAL -> COUNTER for the first time: require email & password
        if (!email) {
          throw badRequest(
            "Email is required when promoting GENERAL staff to COUNTER"
          );
        }
        if (!password || password.length < 6) {
          throw badRequest(
            "Password (min 6 characters) is required when promoting GENERAL staff to COUNTER"
          );
        }

        const emailTaken = await prisma.user.findUnique({
          where: { email },
          select: { id: true },
        });
        if (emailTaken) {
          throw conflict(`An account with email "${email}" already exists`);
        }

        const passwordHash = await bcrypt.hash(password, 12);
        const newUser = await prisma.user.create({
          data: {
            tenantId,
            branchId: targetBranchId,
            email,
            passwordHash,
            role: Role.COUNTER,
            isActive: true,
          },
        });
        linkedUserId = newUser.id;
      }
    } else if (targetType === StaffType.GENERAL && existing.userId) {
      // Demoting COUNTER -> GENERAL: revoke login while preserving historical orders
      await prisma.user.update({
        where: { id: existing.userId },
        data: { isActive: false },
      });
    }

    const updated = await prisma.staffProfile.update({
      where: { id: staffId },
      data: {
        branchId: targetBranchId,
        type: targetType,
        ...(linkedUserId ? { userId: linkedUserId } : {}),
        ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl || null } : {}),
        ...(name !== undefined ? { name } : {}),
        ...(phone !== undefined ? { phone } : {}),
        ...(homeAddress !== undefined
          ? { homeAddress: homeAddress || null }
          : {}),
        ...(designation !== undefined
          ? { designation: designation || null }
          : {}),
        ...(notes !== undefined ? { notes: notes || null } : {}),
        ...(isActive !== undefined ? { isActive } : {}),
      },
      include: staffInclude,
    });

    res.json({ staff: updated });
  } catch (err) {
    next(err);
  }
});

export default router;
