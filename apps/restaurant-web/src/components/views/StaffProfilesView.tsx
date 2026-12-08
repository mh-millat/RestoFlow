"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Info,
  Loader2,
  Plus,
  Search,
  User as UserIcon,
  Users,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useTenantAuth } from "@/context/TenantAuthContext";
import { ImageUploadField } from "@/components/ImageUploadField";
import type { BranchRecord } from "@/components/views/BranchesView";

interface StaffRecord {
  id: string;
  tenantId: string;
  branchId: string;
  userId: string | null;
  type: "COUNTER" | "GENERAL";
  avatarUrl: string | null;
  name: string;
  phone: string;
  homeAddress: string | null;
  designation: string | null;
  notes: string | null;
  isActive: boolean;
  branch: {
    id: string;
    name: string;
    isArchived: boolean;
  };
  user: {
    id: string;
    email: string;
    role: string;
    isActive: boolean;
  } | null;
}

export function StaffProfilesView() {
  const { tenant } = useTenantAuth();
  const [staffList, setStaffList] = useState<StaffRecord[]>([]);
  const [branches, setBranches] = useState<BranchRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "COUNTER" | "GENERAL">(
    "ALL"
  );

  // Selected vs Create mode
  const [selectedId, setSelectedId] = useState<string | "NEW" | null>(null);

  // Form state
  const [avatarUrl, setAvatarUrl] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState<"COUNTER" | "GENERAL">("COUNTER");
  const [designation, setDesignation] = useState("");
  const [homeAddress, setHomeAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [branchId, setBranchId] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [staffRes, branchRes] = await Promise.all([
        apiRequest<{ staff: StaffRecord[] }>("/api/staff"),
        apiRequest<{ branches: BranchRecord[] }>(
          "/api/branches?includeArchived=false"
        ),
      ]);
      setStaffList(staffRes.staff);
      setBranches(branchRes.branches);

      if (staffRes.staff.length > 0 && !selectedId) {
        setSelectedId(staffRes.staff[0].id);
      } else if (staffRes.staff.length === 0) {
        setSelectedId("NEW");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedStaff = useMemo(
    () => staffList.find((s) => s.id === selectedId) ?? null,
    [staffList, selectedId]
  );

  useEffect(() => {
    setFormError(null);
    setFormSuccess(null);

    if (selectedId === "NEW") {
      setAvatarUrl("");
      setName("");
      setPhone("");
      setType("COUNTER");
      setDesignation("");
      setHomeAddress("");
      setNotes("");
      setBranchId(branches[0]?.id ?? "");
      setIsActive(true);
      setEmail("");
      setPassword("");
      return;
    }

    if (selectedStaff) {
      setAvatarUrl(selectedStaff.avatarUrl ?? "");
      setName(selectedStaff.name);
      setPhone(selectedStaff.phone);
      setType(selectedStaff.type);
      setDesignation(selectedStaff.designation ?? "");
      setHomeAddress(selectedStaff.homeAddress ?? "");
      setNotes(selectedStaff.notes ?? "");
      setBranchId(selectedStaff.branchId);
      setIsActive(selectedStaff.isActive);
      setEmail(selectedStaff.user?.email ?? "");
      setPassword("");
    }
  }, [selectedId, selectedStaff, branches]);

  const filteredStaff = useMemo(() => {
    return staffList.filter((item) => {
      if (roleFilter !== "ALL" && item.type !== roleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchBranch = item.branch.name.toLowerCase().includes(q);
        const matchDesig = (item.designation ?? "").toLowerCase().includes(q);
        return matchName || matchBranch || matchDesig;
      }
      return true;
    });
  }, [staffList, roleFilter, search]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!branchId) {
      setFormError("Please create at least one active branch first.");
      return;
    }

    setSaving(true);
    try {
      if (selectedId === "NEW") {
        const res = await apiRequest<{ staff: StaffRecord }>("/api/staff", {
          method: "POST",
          body: JSON.stringify({
            branchId,
            type,
            avatarUrl,
            name,
            phone,
            homeAddress,
            designation,
            notes,
            ...(type === "COUNTER" ? { email, password } : {}),
          }),
        });
        setFormSuccess(`Added ${res.staff.name} to staff directory.`);
        const refreshed = await apiRequest<{ staff: StaffRecord[] }>("/api/staff");
        setStaffList(refreshed.staff);
        setSelectedId(res.staff.id);
      } else if (selectedStaff) {
        const payload: Record<string, unknown> = {
          branchId,
          type,
          avatarUrl,
          name,
          phone,
          homeAddress,
          designation,
          notes,
          isActive,
        };
        if (type === "COUNTER") {
          if (email.trim()) payload.email = email.trim();
          if (password.trim()) payload.password = password.trim();
        }

        const res = await apiRequest<{ staff: StaffRecord }>(
          `/api/staff/${selectedStaff.id}`,
          {
            method: "PATCH",
            body: JSON.stringify(payload),
          }
        );
        setFormSuccess(`Saved changes for ${res.staff.name}.`);
        setPassword("");
        const refreshed = await apiRequest<{ staff: StaffRecord[] }>("/api/staff");
        setStaffList(refreshed.staff);
      }
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save staff profile"
      );
    } finally {
      setSaving(false);
    }
  }

  const needsInitialCredentials =
    type === "COUNTER" &&
    (selectedId === "NEW" || !selectedStaff?.user);

  return (
    <div className="space-y-5">
      {/* Header matching image_45bac5.jpg */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1917]">
            Staff &amp; Profiles — {tenant?.name}
          </h1>
          <p className="text-xs text-[#78716C]">
            Manage COUNTER logins and GENERAL staff profiles across branches
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={() => setSelectedId("NEW")}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14532D]/90"
        >
          <Plus className="h-4 w-4" />
          Add Staff
        </motion.button>
      </div>

      {/* Two-Column Split matching Bottom-Right screen of image_45bac5.jpg */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left Card: Staff Directory */}
        <div className="lg:col-span-4 rounded-xl border border-[#E5E2DC] bg-white p-4 flex flex-col">
          <h2 className="text-sm font-bold text-[#1C1917]">Staff Directory</h2>

          <div className="relative mt-3">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] py-2 pl-8 pr-3 text-xs text-[#1C1917] outline-none focus:border-[#14532D]"
            />
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            {(["ALL", "COUNTER", "GENERAL"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setRoleFilter(tab)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                  roleFilter === tab
                    ? "bg-[#14532D] text-white"
                    : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                {tab === "ALL" ? "All" : tab}
              </button>
            ))}
          </div>

          <div className="mt-3 flex-1 space-y-2 overflow-y-auto max-h-[540px] pr-1">
            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-14 animate-pulse rounded-lg bg-[#FAF9F6]"
                  />
                ))}
              </div>
            ) : filteredStaff.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#78716C]">
                <Users className="mx-auto mb-1.5 h-6 w-6 opacity-60" />
                No staff members match your filter.
              </div>
            ) : (
              filteredStaff.map((member) => {
                const isSelected = member.id === selectedId;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => setSelectedId(member.id)}
                    className={`flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition ${
                      isSelected
                        ? "border-[#14532D] bg-[#14532D]/5"
                        : "border-transparent hover:border-[#E5E2DC] hover:bg-[#FAF9F6]"
                    }`}
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E2DC] bg-[#FAF9F6]">
                      {member.avatarUrl ? (
                        <img
                          src={member.avatarUrl}
                          alt={member.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserIcon className="h-4 w-4 text-[#78716C]" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#1C1917]">
                        {member.name}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                            member.type === "COUNTER"
                              ? "bg-[#14532D]/10 text-[#14532D]"
                              : "bg-[#E5E2DC] text-[#57534E]"
                          }`}
                        >
                          {member.type}
                        </span>
                        <span className="truncate text-[11px] text-[#78716C]">
                          {member.branch.name}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Card: Staff Profile Form */}
        <div className="lg:col-span-8 rounded-xl border border-[#E5E2DC] bg-white p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DC] pb-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E2DC] bg-[#FAF9F6]">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name || "Staff Avatar"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserIcon className="h-7 w-7 text-[#78716C]" />
                )}
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#1C1917]">
                  {selectedId === "NEW"
                    ? "New Staff Member"
                    : name || "Staff Profile"}
                </h2>
                <span
                  className={`mt-1 inline-block rounded px-2 py-0.5 text-[11px] font-bold uppercase ${
                    type === "COUNTER"
                      ? "bg-[#14532D]/10 text-[#14532D]"
                      : "bg-[#E5E2DC] text-[#57534E]"
                  }`}
                >
                  {type}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <ImageUploadField
              bucket="staffAvatars"
              value={avatarUrl}
              onChange={setAvatarUrl}
              label="Profile Avatar (Optional)"
              helperText="Upload staff photo to EdgeStore staffAvatars bucket"
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ariful Islam"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  Phone Number *
                </label>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+880 1711-234567"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  Role Type *
                </label>
                <select
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as "COUNTER" | "GENERAL")
                  }
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                >
                  <option value="COUNTER">Counter (Login Enabled)</option>
                  <option value="GENERAL">General (Roster Only)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  Designation
                </label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="Senior Cashier / Waiter / Chef"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  Home Address
                </label>
                <input
                  type="text"
                  value={homeAddress}
                  onChange={(e) => setHomeAddress(e.target.value)}
                  placeholder="Plot 12, Road 3, Sector 10, Mirpur, Dhaka"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                  Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Morning shift / Emergency contact"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                />
              </div>
            </div>

            {/* Branch Transfer Dropdown */}
            <div>
              <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                Branch Transfer *
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                required
                className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
              >
                {branches.length === 0 && (
                  <option value="">No active branches available</option>
                )}
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-[#78716C]">
                <Info className="h-3 w-3" />
                Transferring a staff member preserves who handled past orders.
              </p>
            </div>

            {selectedId !== "NEW" && (
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1C1917]">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="accent-[#14532D]"
                />
                Staff Active (uncheck to suspend profile &amp; login access)
              </label>
            )}

            {/* Conditional COUNTER Login Credentials */}
            {type === "COUNTER" && (
              <div className="rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-4 space-y-3">
                <p className="text-xs font-semibold text-[#14532D]">
                  Counter POS Login Credentials
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      Login Email {needsInitialCredentials ? "*" : ""}
                    </label>
                    <input
                      type="email"
                      required={needsInitialCredentials}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="cashier@kacchibhai.com"
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      {needsInitialCredentials
                        ? "Initial Password *"
                        : "New Password (leave blank to keep)"}
                    </label>
                    <input
                      type="password"
                      required={needsInitialCredentials}
                      minLength={needsInitialCredentials ? 6 : undefined}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••"
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                    />
                  </div>
                </div>
              </div>
            )}

            {formError && (
              <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]">
                {formError}
              </div>
            )}

            {formSuccess && (
              <div className="rounded-lg border border-[#14532D]/30 bg-[#14532D]/5 px-3 py-2 text-xs font-medium text-[#14532D]">
                {formSuccess}
              </div>
            )}

            <div className="flex justify-end pt-2">
              <motion.button
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C2410C]/90 disabled:opacity-60"
              >
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {selectedId === "NEW" ? "Create Staff Member" : "Save Changes"}
              </motion.button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
