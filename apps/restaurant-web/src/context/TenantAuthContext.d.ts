import React from "react";
export interface TenantBranding {
    id: string;
    name: string;
    logo: string;
    hqAddress: string;
    slogan: string | null;
    subdomain: string;
    cutoffHour: number;
    activeBranchCount: number;
}
export interface RestaurantUser {
    id: string;
    email: string;
    role: "ADMIN" | "COUNTER";
    tenantId: string;
    branchId: string | null;
    staffProfile?: {
        id: string;
        name: string;
        avatarUrl: string | null;
        designation: string | null;
        type: "COUNTER" | "GENERAL";
    } | null;
    branch?: {
        id: string;
        name: string;
        address: string | null;
        phone: string | null;
        isArchived: boolean;
    } | null;
}
interface TenantAuthContextValue {
    tenant: TenantBranding | null;
    user: RestaurantUser | null;
    booting: boolean;
    bootError: string | null;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}
export declare function TenantAuthProvider({ children, }: {
    children: React.ReactNode;
}): React.JSX.Element;
export declare function useTenantAuth(): TenantAuthContextValue;
export {};
//# sourceMappingURL=TenantAuthContext.d.ts.map