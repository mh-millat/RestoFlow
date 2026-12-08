import type { NextFunction, Request, Response } from "express";
import { Role } from "@prisma/client";
import { forbidden, unauthorized } from "../lib/errors.js";
import { verifyToken } from "../lib/jwt.js";
import { prisma } from "../lib/prisma.js";

/**
 * Verifies the Bearer JWT, ensures the user exists and is still active,
 * and attaches `req.user` to the request.
 */
export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw unauthorized("Missing or invalid Authorization header");
    }

    const token = authHeader.slice("Bearer ".length).trim();
    if (!token) {
      throw unauthorized("Missing authentication token");
    }

    const payload = verifyToken(token);

    const user = await prisma.user.findUnique({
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
      throw unauthorized("User account no longer exists");
    }

    if (!user.isActive) {
      throw forbidden("Account is inactive or login access has been revoked");
    }

    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId,
      branchId: user.branchId,
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Restricts route access to users with one of the specified roles.
 */
export function requireRole(...allowedRoles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(unauthorized());
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(forbidden("You do not have permission to perform this action"));
      return;
    }

    next();
  };
}

/**
 * Ensures tenant-bound users (ADMIN, COUNTER) have a valid tenantId and cannot
 * access resources belonging to another tenant via params, query, body, or x-tenant-id header.
 */
export function requireTenantScope(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(unauthorized());
    return;
  }

  if (req.user.role === Role.SUPER_ADMIN) {
    next();
    return;
  }

  if (!req.user.tenantId) {
    next(forbidden("User is not associated with any tenant"));
    return;
  }

  const candidateTenantIds = [
    req.params?.tenantId,
    typeof req.query?.tenantId === "string" ? req.query.tenantId : undefined,
    typeof req.body?.tenantId === "string" ? req.body.tenantId : undefined,
    typeof req.headers["x-tenant-id"] === "string"
      ? req.headers["x-tenant-id"]
      : undefined,
  ].filter((v): v is string => Boolean(v));

  for (const candidate of candidateTenantIds) {
    if (candidate !== req.user.tenantId) {
      next(forbidden("Cross-tenant access is forbidden"));
      return;
    }
  }

  next();
}

/**
 * Ensures COUNTER staff can only access resources within their assigned branchId.
 * ADMIN users are allowed across branches within their tenant (verified per-resource).
 */
export function requireBranchScope(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(unauthorized());
    return;
  }

  if (req.user.role === Role.SUPER_ADMIN || req.user.role === Role.ADMIN) {
    next();
    return;
  }

  if (!req.user.branchId) {
    next(forbidden("Counter user is not assigned to any branch"));
    return;
  }

  const candidateBranchIds = [
    req.params?.branchId,
    typeof req.query?.branchId === "string" ? req.query.branchId : undefined,
    typeof req.body?.branchId === "string" ? req.body.branchId : undefined,
  ].filter((v): v is string => Boolean(v));

  for (const candidate of candidateBranchIds) {
    if (candidate !== req.user.branchId) {
      next(forbidden("Cross-branch access is forbidden for COUNTER staff"));
      return;
    }
  }

  next();
}
