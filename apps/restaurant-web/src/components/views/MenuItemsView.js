"use client";
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuItemsView = MenuItemsView;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const api_1 = require("@/lib/api");
const format_1 = require("@/lib/format");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
const ImageUploadField_1 = require("@/components/ImageUploadField");
const CATEGORIES = [
    "All",
    "Mains",
    "Appetizers",
    "Drinks",
    "Desserts",
    "Sides",
];
function MenuItemsView() {
    const { tenant } = (0, TenantAuthContext_1.useTenantAuth)();
    const [items, setItems] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [error, setError] = (0, react_1.useState)(null);
    const [categoryFilter, setCategoryFilter] = (0, react_1.useState)("All");
    const [search, setSearch] = (0, react_1.useState)("");
    // Create / Edit Modal
    const [modalOpen, setModalOpen] = (0, react_1.useState)(false);
    const [editingItem, setEditingItem] = (0, react_1.useState)(null);
    const [name, setName] = (0, react_1.useState)("");
    const [category, setCategory] = (0, react_1.useState)("Mains");
    const [basePrice, setBasePrice] = (0, react_1.useState)("");
    const [imageUrl, setImageUrl] = (0, react_1.useState)("");
    const [isActive, setIsActive] = (0, react_1.useState)(true);
    const [saving, setSaving] = (0, react_1.useState)(false);
    const [formError, setFormError] = (0, react_1.useState)(null);
    const loadMenu = (0, react_1.useCallback)(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await (0, api_1.apiRequest)("/api/menu");
            setItems(data.items);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load menu items");
        }
        finally {
            setLoading(false);
        }
    }, []);
    (0, react_1.useEffect)(() => {
        loadMenu();
    }, [loadMenu]);
    const filteredItems = (0, react_1.useMemo)(() => {
        return items.filter((item) => {
            if (categoryFilter !== "All" && item.category !== categoryFilter) {
                return false;
            }
            if (search.trim()) {
                const q = search.toLowerCase();
                return (item.name.toLowerCase().includes(q) ||
                    item.category.toLowerCase().includes(q));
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
    function openEditModal(item) {
        setEditingItem(item);
        setName(item.name);
        setCategory(item.category);
        setBasePrice(String(item.basePrice));
        setImageUrl(item.imageUrl ?? "");
        setIsActive(item.isActive);
        setFormError(null);
        setModalOpen(true);
    }
    async function handleSaveItem(e) {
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
                await (0, api_1.apiRequest)(`/api/menu/${editingItem.id}`, {
                    method: "PATCH",
                    body: JSON.stringify(payload),
                });
            }
            else {
                await (0, api_1.apiRequest)("/api/menu", {
                    method: "POST",
                    body: JSON.stringify(payload),
                });
            }
            setModalOpen(false);
            await loadMenu();
        }
        catch (err) {
            setFormError(err instanceof Error ? err.message : "Failed to save menu item");
        }
        finally {
            setSaving(false);
        }
    }
    async function handleToggleActive(item) {
        try {
            await (0, api_1.apiRequest)(`/api/menu/${item.id}`, {
                method: "PATCH",
                body: JSON.stringify({ isActive: !item.isActive }),
            });
            setItems((prev) => prev.map((i) => i.id === item.id ? { ...i, isActive: !item.isActive } : i));
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update availability");
        }
    }
    async function handleDeleteItem(item) {
        try {
            await (0, api_1.apiRequest)(`/api/menu/${item.id}`, {
                method: "DELETE",
            });
            setItems((prev) => prev.filter((i) => i.id !== item.id));
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to delete menu item");
        }
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("h1", { className: "text-xl font-bold text-[#1C1917]", children: ["Menu Items \u2014 ", tenant?.name] }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#78716C]", children: "Configure dishes, categories, and availability for Counter POS" })] }), (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.98 }, type: "button", onClick: openCreateModal, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14532D]/90", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-4 w-4" }), "Add Menu Item"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap items-center gap-1.5", children: CATEGORIES.map((cat) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setCategoryFilter(cat), className: `rounded-full px-3 py-1.5 text-xs font-semibold transition ${categoryFilter === cat
                                ? "bg-[#14532D] text-white"
                                : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"}`, children: cat }, cat))) }), (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full sm:w-64", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { className: "absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search menu items...", className: "w-full rounded-lg border border-[#E5E2DC] bg-white py-2 pl-8 pr-3 text-xs outline-none focus:border-[#14532D]" })] })] }), error && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-4 py-3 text-xs font-medium text-[#C2410C]", children: error })), loading ? ((0, jsx_runtime_1.jsx)("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: [1, 2, 3, 4].map((n) => ((0, jsx_runtime_1.jsx)("div", { className: "h-32 animate-pulse rounded-xl border border-[#E5E2DC] bg-white" }, n))) })) : filteredItems.length === 0 ? ((0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-dashed border-[#E5E2DC] bg-white p-12 text-center", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.UtensilsCrossed, { className: "mx-auto mb-2 h-8 w-8 text-[#78716C]" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm font-semibold text-[#1C1917]", children: "No menu items found" }), (0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-xs text-[#78716C]", children: "Add dishes like Kacchi Biryani (Full), Mutton Rezala, or Borhani." })] })) : ((0, jsx_runtime_1.jsx)("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: filteredItems.map((item, idx) => ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, delay: idx * 0.03 }, className: `rounded-xl border bg-white p-4 transition ${item.isActive
                        ? "border-[#E5E2DC]"
                        : "border-[#E5E2DC] opacity-70"}`, children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-start gap-3.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5E2DC] bg-[#FAF9F6]", children: item.imageUrl ? ((0, jsx_runtime_1.jsx)("img", { src: item.imageUrl, alt: item.name, className: "h-full w-full object-cover" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.UtensilsCrossed, { className: "h-6 w-6 text-[#14532D]/60" })) }), (0, jsx_runtime_1.jsxs)("div", { className: "min-w-0 flex-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start justify-between gap-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "truncate text-sm font-bold text-[#1C1917]", children: item.name }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => openEditModal(item), className: "rounded p-1 text-[#78716C] hover:bg-[#FAF9F6] hover:text-[#1C1917]", title: "Edit item", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Pencil, { className: "h-3.5 w-3.5" }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleDeleteItem(item), className: "rounded p-1 text-[#78716C] hover:bg-[#C2410C]/10 hover:text-[#C2410C]", title: "Delete item", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { className: "h-3.5 w-3.5" }) })] })] }), (0, jsx_runtime_1.jsx)("span", { className: "mt-0.5 inline-block rounded bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#78716C] border border-[#E5E2DC]", children: item.category }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-2.5 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-base font-bold text-[#14532D]", children: (0, format_1.formatBDT)(item.basePrice) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleToggleActive(item), className: `rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition ${item.isActive
                                                    ? "bg-[#14532D]/10 text-[#14532D] hover:bg-[#14532D]/20"
                                                    : "bg-[#C2410C]/10 text-[#C2410C] hover:bg-[#C2410C]/20"}`, children: item.isActive ? "ACTIVE" : "INACTIVE" })] })] })] }) }, item.id))) })), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: modalOpen && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-md rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-4 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-[#1C1917]", children: editingItem ? "Edit Menu Item" : "Add Menu Item" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setModalOpen(false), className: "rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { className: "h-4 w-4" }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSaveItem, className: "space-y-4", children: [(0, jsx_runtime_1.jsx)(ImageUploadField_1.ImageUploadField, { bucket: "menuImages", value: imageUrl, onChange: setImageUrl, label: "Dish Photo (Optional)", helperText: "Upload to EdgeStore menuImages bucket" }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Item Name *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: name, onChange: (e) => setName(e.target.value), placeholder: "Kacchi Biryani (Full)", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Category *" }), (0, jsx_runtime_1.jsx)("select", { value: category, onChange: (e) => setCategory(e.target.value), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]", children: CATEGORIES.filter((c) => c !== "All").map((c) => ((0, jsx_runtime_1.jsx)("option", { value: c, children: c }, c))) })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Base Price (\u09F3) *" }), (0, jsx_runtime_1.jsx)("input", { type: "number", required: true, min: "1", step: "0.01", value: basePrice, onChange: (e) => setBasePrice(e.target.value), placeholder: "380", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] })] }), (0, jsx_runtime_1.jsxs)("label", { className: "inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1C1917]", children: [(0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: isActive, onChange: (e) => setIsActive(e.target.checked), className: "accent-[#14532D]" }), "Available on Counter POS"] }), formError && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]", children: formError })), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-end gap-2 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setModalOpen(false), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C] hover:bg-[#FAF9F6]", children: "Cancel" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: saving, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90 disabled:opacity-60", children: [saving && (0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-3.5 w-3.5 animate-spin" }), editingItem ? "Save Item" : "Create Item"] })] })] })] }) })) })] }));
}
//# sourceMappingURL=MenuItemsView.js.map