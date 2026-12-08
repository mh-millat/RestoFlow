"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Building2,
  Copy,
  Check,
  LogOut,
  Plus,
  UserPlus,
  X,
  Loader2,
  Store,
} from "lucide-react";
import { ImageUploadField } from "@/components/ImageUploadField";
import {
  apiRequest,
  clearStoredToken,
  getStoredToken,
} from "@/lib/api";

interface TenantAdminSummary {
  id: string;
  email: string;
  isActive: boolean;
  createdAt: string;
}

interface TenantRecord {
  id: string;
  logo: string;
  name: string;
  hqAddress: string;
  slogan: string | null;
  subdomain: string;
  cutoffHour: number;
  createdAt: string;
  branchCount: number;
  admins: TenantAdminSummary[];
}

export default function SuperAdminDashboardPage() {
  const router = useRouter();
  const [authChecking, setAuthChecking] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [tenants, setTenants] = useState<TenantRecord[]>([]);
  const [loadingTenants, setLoadingTenants] = useState(true);

  // Create Tenant Form State
  const [logo, setLogo] = useState("");
  const [name, setName] = useState("");
  const [hqAddress, setHqAddress] = useState("");
  const [subdomain, setSubdomain] = useState("");
  const [slogan, setSlogan] = useState("");
  const [cutoffHour, setCutoffHour] = useState(4);
  const [creatingTenant, setCreatingTenant] = useState(false);
  const [tenantError, setTenantError] = useState<string | null>(null);
  const [tenantSuccess, setTenantSuccess] = useState<string | null>(null);

  // Copy Tenant ID feedback
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create Initial Admin Modal State
  const [adminModalTenant, setAdminModalTenant] = useState<TenantRecord | null>(
    null
  );
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [creatingAdmin, setCreatingAdmin] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  async function fetchTenants() {
    setLoadingTenants(true);
    try {
      const data = await apiRequest<{ tenants: TenantRecord[] }>(
        "/api/super-admin/tenants"
      );
      setTenants(data.tenants);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTenants(false);
    }
  }

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      router.replace("/login");
      return;
    }

    apiRequest<{ user: { email: string; role: string } }>("/api/auth/me")
      .then((res) => {
        if (res.user.role !== "SUPER_ADMIN") {
          clearStoredToken();
          router.replace("/login");
          return;
        }
        setUserEmail(res.user.email);
        setAuthChecking(false);
        fetchTenants();
      })
      .catch(() => {
        clearStoredToken();
        router.replace("/login");
      });
  }, [router]);

  async function handleCreateTenant(e: React.FormEvent) {
    e.preventDefault();
    setTenantError(null);
    setTenantSuccess(null);

    if (!logo) {
      setTenantError("Please upload a restaurant logo via EdgeStore.");
      return;
    }

    setCreatingTenant(true);
    try {
      await apiRequest("/api/super-admin/tenants", {
        method: "POST",
        body: JSON.stringify({
          logo,
          name,
          hqAddress,
          subdomain,
          slogan: slogan.trim() || undefined,
          cutoffHour: Number(cutoffHour),
        }),
      });
      setTenantSuccess(`Created tenant "${name}" successfully.`);
      setLogo("");
      setName("");
      setHqAddress("");
      setSubdomain("");
      setSlogan("");
      setCutoffHour(4);
      await fetchTenants();
    } catch (err) {
      setTenantError(
        err instanceof Error ? err.message : "Failed to create tenant"
      );
    } finally {
      setCreatingTenant(false);
    }
  }

  async function handleCreateAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!adminModalTenant) return;
    setAdminError(null);
    setCreatingAdmin(true);

    try {
      await apiRequest(
        `/api/super-admin/tenants/${adminModalTenant.id}/admin`,
        {
          method: "POST",
          body: JSON.stringify({
            email: adminEmail,
            password: adminPassword,
          }),
        }
      );
      setAdminModalTenant(null);
      setAdminEmail("");
      setAdminPassword("");
      await fetchTenants();
    } catch (err) {
      setAdminError(
        err instanceof Error ? err.message : "Failed to create admin user"
      );
    } finally {
      setCreatingAdmin(false);
    }
  }

  function handleCopyId(id: string) {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  function handleLogout() {
    clearStoredToken();
    router.replace("/login");
  }

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6]">
        <div className="flex items-center gap-2 text-sm font-medium text-[#78716C]">
          <Loader2 className="h-4 w-4 animate-spin text-[#14532D]" />
          Loading Super Admin Console...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Top Bar */}
      <header className="border-b border-[#E5E2DC] bg-[#14532D] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/15">
              <Store className="h-5 w-5 text-white" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">Restoflow</span>
              <span className="ml-2.5 rounded-full bg-[#C2410C] px-2.5 py-0.5 text-xs font-semibold text-white">
                Super Admin
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden text-xs text-white/80 sm:inline">
              {userEmail}
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-12">
        {/* Left: Create Tenant Form */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="lg:col-span-5"
        >
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-6">
            <div className="mb-5 flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D]/10 text-[#14532D]">
                <Plus className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1C1917]">
                  Provision New Tenant
                </h2>
                <p className="text-xs text-[#78716C]">
                  Register a restaurant and generate its Tenant ID
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateTenant} className="space-y-4">
              <ImageUploadField
                bucket="tenantLogos"
                value={logo}
                onChange={setLogo}
                label="Restaurant Logo *"
                helperText="Square PNG/JPG logo for login & receipts"
              />

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  Restaurant Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Kacchi Bhai"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  Subdomain / App Domain *
                </label>
                <input
                  type="text"
                  required
                  value={subdomain}
                  onChange={(e) => setSubdomain(e.target.value)}
                  placeholder="kacchibhai.restoflow.app"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  HQ Address *
                </label>
                <input
                  type="text"
                  required
                  value={hqAddress}
                  onChange={(e) => setHqAddress(e.target.value)}
                  placeholder="Plot 12, Road 3, Sector 10, Mirpur, Dhaka"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Slogan (Optional)
                  </label>
                  <input
                    type="text"
                    value={slogan}
                    onChange={(e) => setSlogan(e.target.value)}
                    placeholder="The Authentic Taste of Traditional Feast"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Cutoff Hour
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={cutoffHour}
                    onChange={(e) => setCutoffHour(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              {tenantError && (
                <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]">
                  {tenantError}
                </div>
              )}

              {tenantSuccess && (
                <div className="rounded-lg border border-[#14532D]/30 bg-[#14532D]/5 px-3 py-2 text-xs font-medium text-[#14532D]">
                  {tenantSuccess}
                </div>
              )}

              <motion.button
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={creatingTenant}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]/90 disabled:opacity-60"
              >
                {creatingTenant && <Loader2 className="h-4 w-4 animate-spin" />}
                Create Tenant
              </motion.button>
            </form>
          </div>
        </motion.section>

        {/* Right: Tenant List */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1C1917]">
                Provisioned Restaurants
              </h2>
              <p className="text-xs text-[#78716C]">
                Copy NEXT_PUBLIC_TENANT_ID into each restaurant deployment
              </p>
            </div>
            <span className="rounded-full border border-[#E5E2DC] bg-white px-3 py-1 text-xs font-semibold text-[#14532D]">
              {tenants.length} {tenants.length === 1 ? "Tenant" : "Tenants"}
            </span>
          </div>

          {loadingTenants ? (
            <div className="space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-32 animate-pulse rounded-xl border border-[#E5E2DC] bg-white"
                />
              ))}
            </div>
          ) : tenants.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#E5E2DC] bg-white p-10 text-center">
              <Building2 className="mx-auto mb-2 h-8 w-8 text-[#78716C]" />
              <p className="text-sm font-medium text-[#1C1917]">
                No tenants provisioned yet
              </p>
              <p className="mt-1 text-xs text-[#78716C]">
                Create your first restaurant tenant using the form on the left.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tenants.map((tenant, idx) => (
                <motion.div
                  key={tenant.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25, delay: idx * 0.05 }}
                  className="rounded-xl border border-[#E5E2DC] bg-white p-5"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-4">
                      <img
                        src={tenant.logo}
                        alt={tenant.name}
                        className="h-14 w-14 shrink-0 rounded-lg border border-[#E5E2DC] object-cover bg-[#FAF9F6]"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-bold text-[#1C1917]">
                            {tenant.name}
                          </h3>
                          <span className="rounded-full bg-[#14532D]/10 px-2.5 py-0.5 text-xs font-medium text-[#14532D]">
                            {tenant.subdomain}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#78716C]">
                          HQ: {tenant.hqAddress}
                        </p>
                        {tenant.slogan && (
                          <p className="mt-0.5 text-xs italic text-[#78716C]">
                            “{tenant.slogan}”
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setAdminError(null);
                        setAdminModalTenant(tenant);
                      }}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#C2410C] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C2410C]/90"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      Add Admin
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] pt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-[#78716C]">
                        NEXT_PUBLIC_TENANT_ID:
                      </span>
                      <code className="rounded bg-[#FAF9F6] px-2 py-0.5 text-xs font-mono text-[#1C1917] border border-[#E5E2DC]">
                        {tenant.id}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyId(tenant.id)}
                        className="inline-flex items-center gap-1 rounded border border-[#E5E2DC] bg-white px-2 py-0.5 text-xs font-medium text-[#14532D] hover:bg-[#FAF9F6]"
                      >
                        {copiedId === tenant.id ? (
                          <>
                            <Check className="h-3 w-3" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" />
                            Copy
                          </>
                        )}
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#78716C]">
                      <span>{tenant.branchCount} branches</span>
                      <span>•</span>
                      {tenant.admins.length > 0 ? (
                        <span className="font-medium text-[#14532D]">
                          Admin: {tenant.admins.map((a) => a.email).join(", ")}
                        </span>
                      ) : (
                        <span className="font-medium text-[#C2410C]">
                          No Admin created yet
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Create Initial Admin Modal */}
      <AnimatePresence>
        {adminModalTenant && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="w-full max-w-md rounded-xl border border-[#E5E2DC] bg-white p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#1C1917]">
                    Create Initial Admin
                  </h3>
                  <p className="text-xs text-[#78716C]">
                    Tenant: {adminModalTenant.name}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAdminModalTenant(null)}
                  className="rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateAdmin} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Admin Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    placeholder="owner@kacchibhai.com"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Initial Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>

                {adminError && (
                  <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]">
                    {adminError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setAdminModalTenant(null)}
                    className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C] hover:bg-[#FAF9F6]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingAdmin}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90 disabled:opacity-60"
                  >
                    {creatingAdmin && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Create Admin
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
