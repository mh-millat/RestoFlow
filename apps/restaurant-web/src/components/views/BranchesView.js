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
exports.BranchesView = BranchesView;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const api_1 = require("@/lib/api");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
function BranchesView() {
    const { tenant } = (0, TenantAuthContext_1.useTenantAuth)();
    const [branches, setBranches] = (0, react_1.useState)([]);
    const [includeArchived, setIncludeArchived] = (0, react_1.useState)(true);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [error, setError] = (0, react_1.useState)(null);
    // Create/Edit Modal
    const [modalOpen, setModalOpen] = (0, react_1.useState)(false);
    const [editingBranch, setEditingBranch] = (0, react_1.useState)(null);
    const [name, setName] = (0, react_1.useState)("");
    const [address, setAddress] = (0, react_1.useState)("");
    const [phone, setPhone] = (0, react_1.useState)("");
    const [saving, setSaving] = (0, react_1.useState)(false);
    const [formError, setFormError] = (0, react_1.useState)(null);
    const loadBranches = (0, react_1.useCallback)(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await (0, api_1.apiRequest)(`/api/branches?includeArchived=${includeArchived ? "true" : "false"}`);
            setBranches(data.branches);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load branches");
        }
        finally {
            setLoading(false);
        }
    }, [includeArchived]);
    (0, react_1.useEffect)(() => {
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
    function openEditModal(branch) {
        setEditingBranch(branch);
        setName(branch.name);
        setAddress(branch.address ?? "");
        setPhone(branch.phone ?? "");
        setFormError(null);
        setModalOpen(true);
    }
    async function handleSaveBranch(e) {
        e.preventDefault();
        setFormError(null);
        setSaving(true);
        try {
            if (editingBranch) {
                await (0, api_1.apiRequest)(`/api/branches/${editingBranch.id}`, {
                    method: "PATCH",
                    body: JSON.stringify({ name, address, phone }),
                });
            }
            else {
                await (0, api_1.apiRequest)("/api/branches", {
                    method: "POST",
                    body: JSON.stringify({ name, address, phone }),
                });
            }
            setModalOpen(false);
            await loadBranches();
        }
        catch (err) {
            setFormError(err instanceof Error ? err.message : "Failed to save branch");
        }
        finally {
            setSaving(false);
        }
    }
    async function handleToggleArchive(branch) {
        try {
            await (0, api_1.apiRequest)(`/api/branches/${branch.id}/archive`, {
                method: "PATCH",
            });
            await loadBranches();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update archive status");
        }
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("h1", { className: "text-xl font-bold text-[#1C1917]", children: ["Branches \u2014 ", tenant?.name] }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#78716C]", children: "Create and manage restaurant locations. Archived branches retain historical financial reports." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsxs)("label", { className: "inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-[#1C1917]", children: [(0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: includeArchived, onChange: (e) => setIncludeArchived(e.target.checked), className: "accent-[#14532D]" }), "Show Archived"] }), (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.98 }, onClick: openCreateModal, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14532D]/90", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-4 w-4" }), "Add Branch"] })] })] }), error && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-4 py-3 text-xs font-medium text-[#C2410C]", children: error })), loading ? ((0, jsx_runtime_1.jsx)("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: [1, 2, 3].map((n) => ((0, jsx_runtime_1.jsx)("div", { className: "h-40 animate-pulse rounded-xl border border-[#E5E2DC] bg-white" }, n))) })) : branches.length === 0 ? ((0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-dashed border-[#E5E2DC] bg-white p-12 text-center", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Building2, { className: "mx-auto mb-2 h-8 w-8 text-[#78716C]" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm font-semibold text-[#1C1917]", children: "No branches found" }), (0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-xs text-[#78716C]", children: "Add your first branch (e.g., Dhanmondi HQ or Mirpur Branch)." })] })) : ((0, jsx_runtime_1.jsx)("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3", children: branches.map((branch, idx) => ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, delay: idx * 0.04 }, className: `flex flex-col justify-between rounded-xl border bg-white p-5 ${branch.isArchived
                        ? "border-[#C2410C]/30 opacity-85"
                        : "border-[#E5E2DC]"}`, children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start justify-between gap-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-[#1C1917]", children: branch.name }), (0, jsx_runtime_1.jsx)("span", { className: `shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${branch.isArchived
                                                ? "bg-[#C2410C]/10 text-[#C2410C]"
                                                : "bg-[#14532D]/10 text-[#14532D]"}`, children: branch.isArchived ? "ARCHIVED" : "ACTIVE" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-3 space-y-1.5 text-xs text-[#78716C]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.MapPin, { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }), (0, jsx_runtime_1.jsx)("span", { children: branch.address || "No address provided" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Phone, { className: "h-3.5 w-3.5 shrink-0" }), (0, jsx_runtime_1.jsx)("span", { children: branch.phone || "No phone provided" })] })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-5 flex items-center justify-end gap-2 border-t border-[#E5E2DC] pt-3", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => openEditModal(branch), className: "inline-flex items-center gap-1 rounded-lg border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#1C1917] hover:bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Pencil, { className: "h-3.5 w-3.5" }), "Edit"] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleToggleArchive(branch), className: `inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${branch.isArchived
                                        ? "bg-[#14532D]/10 text-[#14532D] hover:bg-[#14532D]/20"
                                        : "bg-[#C2410C]/10 text-[#C2410C] hover:bg-[#C2410C]/20"}`, children: branch.isArchived ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(lucide_react_1.ArchiveRestore, { className: "h-3.5 w-3.5" }), "Restore"] })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Archive, { className: "h-3.5 w-3.5" }), "Archive"] })) })] })] }, branch.id))) })), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: modalOpen && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-md rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-4 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-[#1C1917]", children: editingBranch ? "Edit Branch" : "Add New Branch" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setModalOpen(false), className: "rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { className: "h-4 w-4" }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSaveBranch, className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Branch Name *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: name, onChange: (e) => setName(e.target.value), placeholder: "Dhanmondi Branch", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Address" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: address, onChange: (e) => setAddress(e.target.value), placeholder: "Road 27, Dhanmondi, Dhaka", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Phone Number" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: phone, onChange: (e) => setPhone(e.target.value), placeholder: "+880 1711-000000", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), formError && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]", children: formError })), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-end gap-2 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setModalOpen(false), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C] hover:bg-[#FAF9F6]", children: "Cancel" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: saving, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90 disabled:opacity-60", children: [saving && (0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-3.5 w-3.5 animate-spin" }), editingBranch ? "Save Branch" : "Create Branch"] })] })] })] }) })) })] }));
}
//# sourceMappingURL=BranchesView.js.map