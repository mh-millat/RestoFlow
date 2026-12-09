import { Role } from "@prisma/client";
export interface JwtPayload {
    userId: string;
    role: Role;
    tenantId: string | null;
    branchId: string | null;
}
export declare function signToken(payload: JwtPayload): string;
export declare function verifyToken(token: string): JwtPayload;
//# sourceMappingURL=jwt.d.ts.map