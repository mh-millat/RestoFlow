"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Archive,
  ArchiveRestore,
  Building2,
  Loader2,
  MapPin,
  Pencil,
  Phone,
  Plus,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { useTenantAuth } from "@/context/TenantAuthContext";

export interface BranchRecord {
  id: string;
  tenantId: string;
  name: string;
  address: string | null;
  phone: string | null;
  isArchived: boolean;
  createdAt: string;
}

export function BranchesView() {
  const { tenant } = useTenantAuth();
  const [branches, setBranches] = useState<BranchRecord[]>([]);
  const [includeArchived, setIncludeArchived] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create/Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<BranchRecord | null>(null);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadBranches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ branches: BranchRecord[] }>(
        `/api/branches?includeArchived=${includeArchived ? "true" : "false"}`
      );
      setBranches(data.branches);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load branches");
    } finally {
      setLoading(false);
    }
  }, [includeArchived]);

  useEffect(() => {
    loadBranches();
  }, [loadBranches]);

  function openCreateModal() {
    setEditingBranch(null);
    setName("");
    setAddress("");
    setPhone("");
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(branch: BranchRecord) {
    setEditingBranch(branch);
    setName(branch.name);
    setAddress(branch.address ?? "");
    setPhone(branch.phone ?? "");
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveBranch(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      if (editingBranch) {
        await apiRequest(`/api/branches/${editingBranch.id}`, {
          method: "PATCH",
          body: JSON.stringify({ name, address, phone }),
        });
      } else {
        await apiRequest("/api/branches", {
          method: "POST",
          body: JSON.stringify({ name, address, phone }),
        });
      }
      setModalOpen(false);
      await loadBranches();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save branch"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleArchive(branch: BranchRecord) {
    try {
      await apiRequest(`/api/branches/${branch.id}/archive`, {
        method: "PATCH",
      });
      await loadBranches();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update archive status"
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1917]">
            Branches — {tenant?.name}
          </h1>
          <p className="text-xs text-[#78716C]">
            Create and manage restaurant locations. Archived branches retain
            historical financial reports.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-[#1C1917]">
            <input
              type="checkbox"
              checked={includeArchived}
              onChange={(e) => setIncludeArchived(e.target.checked)}
              className="accent-[#14532D]"
            />
            Show Archived
          </label>

          <motion.button
            whileTap={{ scale: 0.98 }}
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14532D]/90"
          >
            <Plus className="h-4 w-4" />
            Add Branch
          </motion.button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-4 py-3 text-xs font-medium text-[#C2410C]">
          {error}
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-40 animate-pulse rounded-xl border border-[#E5E2DC] bg-white"
            />
          ))}
        </div>
      ) : branches.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5E2DC] bg-white p-12 text-center">
          <Building2 className="mx-auto mb-2 h-8 w-8 text-[#78716C]" />
          <p className="text-sm font-semibold text-[#1C1917]">
            No branches found
          </p>
          <p className="mt-1 text-xs text-[#78716C]">
            Add your first branch (e.g., Dhanmondi HQ or Mirpur Branch).
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch, idx) => (
            <motion.div
              key={branch.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.04 }}
              className={`flex flex-col justify-between rounded-xl border bg-white p-5 ${
                branch.isArchived
                  ? "border-[#C2410C]/30 opacity-85"
                  : "border-[#E5E2DC]"
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-bold text-[#1C1917]">
                    {branch.name}
                  </h3>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      branch.isArchived
                        ? "bg-[#C2410C]/10 text-[#C2410C]"
                        : "bg-[#14532D]/10 text-[#14532D]"
                    }`}
                  >
                    {branch.isArchived ? "ARCHIVED" : "ACTIVE"}
                  </span>
                </div>

                <div className="mt-3 space-y-1.5 text-xs text-[#78716C]">
                  <div className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                    <span>{branch.address || "No address provided"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 shrink-0" />
                    <span>{branch.phone || "No phone provided"}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#E5E2DC] pt-3">
                <button
                  type="button"
                  onClick={() => openEditModal(branch)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#FAF9F6]"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleArchive(branch)}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    branch.isArchived
                      ? "bg-[#14532D]/10 text-[#14532D] hover:bg-[#14532D]/20"
                      : "bg-[#C2410C]/10 text-[#C2410C] hover:bg-[#C2410C]/20"
                  }`}
                >
                  {branch.isArchived ? (
                    <>
                      <ArchiveRestore className="h-3.5 w-3.5" />
                      Restore
                    </>
                  ) : (
                    <>
                      <Archive className="h-3.5 w-3.5" />
                      Archive
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      <AnimatePresence>
        {modalOpen && (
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
                <h3 className="text-base font-bold text-[#1C1917]">
                  {editingBranch ? "Edit Branch" : "Add New Branch"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveBranch} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Branch Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Dhanmondi Branch"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Address
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Road 27, Dhanmondi, Dhaka"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+880 1711-000000"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>

                {formError && (
                  <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]">
                    {formError}
                  </div>
                )}

                <div className="flex items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C] hover:bg-[#FAF9F6]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90 disabled:opacity-60"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    {editingBranch ? "Save Branch" : "Create Branch"}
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
