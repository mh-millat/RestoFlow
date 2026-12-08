"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import { useTenantAuth } from "@/context/TenantAuthContext";
import { ImageUploadField } from "@/components/ImageUploadField";

export interface MenuItemRecord {
  id: string;
  tenantId: string;
  name: string;
  category: string;
  basePrice: number;
  imageUrl: string | null;
  isActive: boolean;
}

const CATEGORIES = [
  "All",
  "Mains",
  "Appetizers",
  "Drinks",
  "Desserts",
  "Sides",
] as const;

export function MenuItemsView() {
  const { tenant } = useTenantAuth();
  const [items, setItems] = useState<MenuItemRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [search, setSearch] = useState("");

  // Create / Edit Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItemRecord | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Mains");
  const [basePrice, setBasePrice] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadMenu = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<{ items: MenuItemRecord[] }>("/api/menu");
      setItems(data.items);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load menu items"
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (categoryFilter !== "All" && item.category !== categoryFilter) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [items, categoryFilter, search]);

  function openCreateModal() {
    setEditingItem(null);
    setName("");
    setCategory("Mains");
    setBasePrice("");
    setImageUrl("");
    setIsActive(true);
    setFormError(null);
    setModalOpen(true);
  }

  function openEditModal(item: MenuItemRecord) {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setBasePrice(String(item.basePrice));
    setImageUrl(item.imageUrl ?? "");
    setIsActive(item.isActive);
    setFormError(null);
    setModalOpen(true);
  }

  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSaving(true);

    try {
      const payload = {
        name,
        category,
        basePrice: Number(basePrice),
        imageUrl,
        isActive,
      };

      if (editingItem) {
        await apiRequest(`/api/menu/${editingItem.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/api/menu", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      setModalOpen(false);
      await loadMenu();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save menu item"
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(item: MenuItemRecord) {
    try {
      await apiRequest(`/api/menu/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      setItems((prev) =>
        prev.map((i) =>
          i.id === item.id ? { ...i, isActive: !item.isActive } : i
        )
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update availability"
      );
    }
  }

  async function handleDeleteItem(item: MenuItemRecord) {
    try {
      await apiRequest(`/api/menu/${item.id}`, {
        method: "DELETE",
      });
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete menu item"
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1917]">
            Menu Items — {tenant?.name}
          </h1>
          <p className="text-xs text-[#78716C]">
            Configure dishes, categories, and availability for Counter POS
          </p>
        </div>

        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14532D]/90"
        >
          <Plus className="h-4 w-4" />
          Add Menu Item
        </motion.button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                categoryFilter === cat
                  ? "bg-[#14532D] text-white"
                  : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search menu items..."
            className="w-full rounded-lg border border-[#E5E2DC] bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-[#14532D]"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-4 py-3 text-xs font-medium text-[#C2410C]">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 animate-pulse rounded-xl border border-[#E5E2DC] bg-white"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#E5E2DC] bg-white p-12 text-center">
          <UtensilsCrossed className="mx-auto mb-2 h-8 w-8 text-[#78716C]" />
          <p className="text-sm font-semibold text-[#1C1917]">
            No menu items found
          </p>
          <p className="mt-1 text-xs text-[#78716C]">
            Add dishes like Kacchi Biryani (Full), Mutton Rezala, or Borhani.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: idx * 0.03 }}
              className={`rounded-xl border bg-white p-4 transition ${
                item.isActive
                  ? "border-[#E5E2DC]"
                  : "border-[#E5E2DC] opacity-70"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5E2DC] bg-[#FAF9F6]">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UtensilsCrossed className="h-6 w-6 text-[#14532D]/60" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="truncate text-sm font-bold text-[#1C1917]">
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(item)}
                        className="rounded p-1 text-[#78716C] hover:bg-[#FAF9F6] hover:text-[#1C1917]"
                        title="Edit item"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item)}
                        className="rounded p-1 text-[#78716C] hover:bg-[#C2410C]/10 hover:text-[#C2410C]"
                        title="Delete item"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  <span className="mt-0.5 inline-block rounded bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#78716C] border border-[#E5E2DC]">
                    {item.category}
                  </span>

                  <div className="mt-2.5 flex items-center justify-between">
                    <span className="text-base font-bold text-[#14532D]">
                      {formatBDT(item.basePrice)}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${
                        item.isActive
                          ? "bg-[#14532D]/10 text-[#14532D] hover:bg-[#14532D]/20"
                          : "bg-[#C2410C]/10 text-[#C2410C] hover:bg-[#C2410C]/20"
                      }`}
                    >
                      {item.isActive ? "ACTIVE" : "INACTIVE"}
                    </button>
                  </div>
                </div>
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
                  {editingItem ? "Edit Menu Item" : "Add Menu Item"}
                </h3>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveItem} className="space-y-4">
                <ImageUploadField
                  bucket="menuImages"
                  value={imageUrl}
                  onChange={setImageUrl}
                  label="Dish Photo (Optional)"
                  helperText="Upload to EdgeStore menuImages bucket"
                />

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Kacchi Biryani (Full)"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      Category *
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                    >
                      {CATEGORIES.filter((c) => c !== "All").map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      Base Price (৳) *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      value={basePrice}
                      onChange={(e) => setBasePrice(e.target.value)}
                      placeholder="380"
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                    />
                  </div>
                </div>

                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1C1917]">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#14532D]"
                  />
                  Available on Counter POS
                </label>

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
                    {editingItem ? "Save Item" : "Create Item"}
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
