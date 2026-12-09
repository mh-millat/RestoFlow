import type { NextFunction, Request, Response } from "express";
import { Role } from "@prisma/client";
/**
 * Verifies the Bearer JWT, ensures the user exists and is still active,
 * and attaches `req.user` to the request.
 */
export declare function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void>;
/**
 * Restricts route access to users with one of the specified roles.
 */
export declare function requireRole(...allowedRoles: Role[]): (req: Request, _res: Response, next: NextFunction) => void;
/**
 * Ensures tenant-bound users (ADMIN, COUNTER) have a valid tenantId and cannot
 * access resources belonging to another tenant via params, query, body, or x-tenant-id header.
 */
export declare function requireTenantScope(req: Request, _res: Response, next: NextFunction): void;
/**
 * Ensures COUNTER staff can only access resources within their assigned branchId.
 * ADMIN users are allowed across branches within their tenant (verified per-resource).
 */
export declare function requireBranchScope(req: Request, _res: Response, next: NextFunction): void;
//# sourceMappingURL=auth.middleware.d.ts.map