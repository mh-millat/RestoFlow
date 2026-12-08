import jwt, { type SignOptions } from "jsonwebtoken";
import { Role } from "@prisma/client";
import { unauthorized } from "./errors.js";

export interface JwtPayload {
  userId: string;
  role: Role;
  tenantId: string | null;
  branchId: string | null;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured");
  }
  return secret;
}

export function signToken(payload: JwtPayload): string {
  const expiresIn = (process.env.JWT_EXPIRES_IN ?? "7d") as SignOptions["expiresIn"];
  return jwt.sign(payload, getJwtSecret(), { expiresIn });
}

export function verifyToken(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, getJwtSecret()) as JwtPayload;
    if (!decoded?.userId || !decoded?.role) {
      throw unauthorized("Invalid token payload");
    }
    return {
      userId: decoded.userId,
      role: decoded.role,
      tenantId: decoded.tenantId ?? null,
      branchId: decoded.branchId ?? null,
    };
  } catch {
    throw unauthorized("Invalid or expired token");
  }
}
