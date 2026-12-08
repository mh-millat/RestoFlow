import { Router } from "express";
import bcrypt from "bcryptjs";
import { forbidden, unauthorized } from "../lib/errors.js";
import { signToken } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { loginSchema } from "../schemas/auth.schema.js";

const router = Router();

/**
 * POST /api/auth/login
 * Authenticates SUPER_ADMIN, ADMIN, or COUNTER users and returns a signed JWT.
 */
router.post("/login", validate(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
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
      throw unauthorized("Invalid email or password");
    }

    if (!user.isActive) {
      throw forbidden("Account is inactive or login access has been revoked");
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw unauthorized("Invalid email or password");
    }

    const token = signToken({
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
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile and tenant/branch context.
 */
router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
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
      throw unauthorized("User not found");
    }

    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
