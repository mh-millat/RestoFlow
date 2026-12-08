"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  apiRequest,
  clearStoredToken,
  getStoredToken,
  setStoredToken,
} from "@/lib/api";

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

const TenantAuthContext = createContext<TenantAuthContextValue | null>(null);

export function TenantAuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [tenant, setTenant] = useState<TenantBranding | null>(null);
  const [user, setUser] = useState<RestaurantUser | null>(null);
  const [booting, setBooting] = useState(true);
  const [bootError, setBootError] = useState<string | null>(null);

  useEffect(() => {
    async function boot() {
      setBooting(true);
      setBootError(null);

      const rawTenantId = process.env.NEXT_PUBLIC_TENANT_ID?.trim();
      const validObjectId =
        rawTenantId && /^[a-fA-F0-9]{24}$/.test(rawTenantId)
          ? rawTenantId
          : undefined;
      const identifier =
        validObjectId || process.env.NEXT_PUBLIC_APP_DOMAIN?.trim();

      if (!identifier) {
        setBootError(
          "NEXT_PUBLIC_TENANT_ID (or NEXT_PUBLIC_APP_DOMAIN) is not configured in .env."
        );
        setBooting(false);
        return;
      }

      try {
        const { tenant: bootedTenant } = await apiRequest<{
          tenant: TenantBranding;
        }>(`/api/public/tenant/${encodeURIComponent(identifier)}`);

        setTenant(bootedTenant);

        const token = getStoredToken();
        if (token) {
          try {
            const { user: me } = await apiRequest<{ user: RestaurantUser }>(
              "/api/auth/me"
            );
            if (
              (me.role === "ADMIN" || me.role === "COUNTER") &&
              me.tenantId === bootedTenant.id
            ) {
              setUser(me);
            } else {
              clearStoredToken();
            }
          } catch {
            clearStoredToken();
          }
        }
      } catch (err) {
        setBootError(
          err instanceof Error
            ? err.message
            : "Failed to load restaurant tenant branding"
        );
      } finally {
        setBooting(false);
      }
    }

    boot();
  }, []);

  async function login(email: string, password: string) {
    if (!tenant) {
      throw new Error("Tenant branding is not loaded.");
    }

    const res = await apiRequest<{
      token: string;
      user: RestaurantUser & { role: string; tenantId: string | null };
    }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    if (res.user.role !== "ADMIN" && res.user.role !== "COUNTER") {
      throw new Error("Authorized ADMIN & COUNTER accounts only.");
    }

    if (res.user.tenantId !== tenant.id) {
      throw new Error(
        `This account does not belong to ${tenant.name}.`
      );
    }

    setStoredToken(res.token);
    setUser(res.user as RestaurantUser);
  }

  function logout() {
    clearStoredToken();
    setUser(null);
  }

  return (
    <TenantAuthContext.Provider
      value={{ tenant, user, booting, bootError, login, logout }}
    >
      {children}
    </TenantAuthContext.Provider>
  );
}

export function useTenantAuth() {
  const ctx = useContext(TenantAuthContext);
  if (!ctx) {
    throw new Error("useTenantAuth must be used inside TenantAuthProvider");
  }
  return ctx;
}
