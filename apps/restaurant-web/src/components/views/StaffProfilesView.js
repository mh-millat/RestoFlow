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
exports.StaffProfilesView = StaffProfilesView;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const api_1 = require("@/lib/api");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
const ImageUploadField_1 = require("@/components/ImageUploadField");
function StaffProfilesView() {
    const { tenant } = (0, TenantAuthContext_1.useTenantAuth)();
    const [staffList, setStaffList] = (0, react_1.useState)([]);
    const [branches, setBranches] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(true);
    // Filters
    const [search, setSearch] = (0, react_1.useState)("");
    const [roleFilter, setRoleFilter] = (0, react_1.useState)("ALL");
    // Selected vs Create mode
    const [selectedId, setSelectedId] = (0, react_1.useState)(null);
    // Form state
    const [avatarUrl, setAvatarUrl] = (0, react_1.useState)("");
    const [name, setName] = (0, react_1.useState)("");
    const [phone, setPhone] = (0, react_1.useState)("");
    const [type, setType] = (0, react_1.useState)("COUNTER");
    const [designation, setDesignation] = (0, react_1.useState)("");
    const [homeAddress, setHomeAddress] = (0, react_1.useState)("");
    const [notes, setNotes] = (0, react_1.useState)("");
    const [branchId, setBranchId] = (0, react_1.useState)("");
    const [isActive, setIsActive] = (0, react_1.useState)(true);
    const [email, setEmail] = (0, react_1.useState)("");
    const [password, setPassword] = (0, react_1.useState)("");
    const [saving, setSaving] = (0, react_1.useState)(false);
    const [formError, setFormError] = (0, react_1.useState)(null);
    const [formSuccess, setFormSuccess] = (0, react_1.useState)(null);
    const loadData = (0, react_1.useCallback)(async () => {
        setLoading(true);
        try {
            const [staffRes, branchRes] = await Promise.all([
                (0, api_1.apiRequest)("/api/staff"),
                (0, api_1.apiRequest)("/api/branches?includeArchived=false"),
            ]);
            setStaffList(staffRes.staff);
            setBranches(branchRes.branches);
            if (staffRes.staff.length > 0 && !selectedId) {
                setSelectedId(staffRes.staff[0].id);
            }
            else if (staffRes.staff.length === 0) {
                setSelectedId("NEW");
            }
        }
        catch (err) {
            console.error(err);
        }
        finally {
            setLoading(false);
        }
    }, [selectedId]);
    (0, react_1.useEffect)(() => {
        loadData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const selectedStaff = (0, react_1.useMemo)(() => staffList.find((s) => s.id === selectedId) ?? null, [staffList, selectedId]);
    (0, react_1.useEffect)(() => {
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
    const filteredStaff = (0, react_1.useMemo)(() => {
        return staffList.filter((item) => {
            if (roleFilter !== "ALL" && item.type !== roleFilter)
                return false;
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
    async function handleSave(e) {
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
                const res = await (0, api_1.apiRequest)("/api/staff", {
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
                const refreshed = await (0, api_1.apiRequest)("/api/staff");
                setStaffList(refreshed.staff);
                setSelectedId(res.staff.id);
            }
            else if (selectedStaff) {
                const payload = {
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
                    if (email.trim())
                        payload.email = email.trim();
                    if (password.trim())
                        payload.password = password.trim();
                }
                const res = await (0, api_1.apiRequest)(`/api/staff/${selectedStaff.id}`, {
                    method: "PATCH",
                    body: JSON.stringify(payload),
                });
                setFormSuccess(`Saved changes for ${res.staff.name}.`);
                setPassword("");
                const refreshed = await (0, api_1.apiRequest)("/api/staff");
                setStaffList(refreshed.staff);
            }
        }
        catch (err) {
            setFormError(err instanceof Error ? err.message : "Failed to save staff profile");
        }
        finally {
            setSaving(false);
        }
    }
    const needsInitialCredentials = type === "COUNTER" &&
        (selectedId === "NEW" || !selectedStaff?.user);
    return ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("h1", { className: "text-xl font-bold text-[#1C1917]", children: ["Staff & Profiles \u2014 ", tenant?.name] }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#78716C]", children: "Manage COUNTER logins and GENERAL staff profiles across branches" })] }), (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.98 }, type: "button", onClick: () => setSelectedId("NEW"), className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14532D]/90", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-4 w-4" }), "Add Staff"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid gap-5 lg:grid-cols-12", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-4 rounded-xl border border-[#E5E2DC] bg-white p-4 flex flex-col", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-sm font-bold text-[#1C1917]", children: "Staff Directory" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative mt-3", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { className: "absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search", className: "w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] py-2 pl-8 pr-3 text-xs text-[#1C1917] outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsx)("div", { className: "mt-2.5 flex items-center gap-1.5", children: ["ALL", "COUNTER", "GENERAL"].map((tab) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setRoleFilter(tab), className: `rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${roleFilter === tab
                                        ? "bg-[#14532D] text-white"
                                        : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"}`, children: tab === "ALL" ? "All" : tab }, tab))) }), (0, jsx_runtime_1.jsx)("div", { className: "mt-3 flex-1 space-y-2 overflow-y-auto max-h-[540px] pr-1", children: loading ? ((0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: [1, 2, 3].map((n) => ((0, jsx_runtime_1.jsx)("div", { className: "h-14 animate-pulse rounded-lg bg-[#FAF9F6]" }, n))) })) : filteredStaff.length === 0 ? ((0, jsx_runtime_1.jsxs)("div", { className: "py-10 text-center text-xs text-[#78716C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Users, { className: "mx-auto mb-1.5 h-6 w-6 opacity-60" }), "No staff members match your filter."] })) : (filteredStaff.map((member) => {
                                    const isSelected = member.id === selectedId;
                                    return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setSelectedId(member.id), className: `flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition ${isSelected
                                            ? "border-[#14532D] bg-[#14532D]/5"
                                            : "border-transparent hover:border-[#E5E2DC] hover:bg-[#FAF9F6]"}`, children: [(0, jsx_runtime_1.jsx)("div", { className: "flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E2DC] bg-[#FAF9F6]", children: member.avatarUrl ? ((0, jsx_runtime_1.jsx)("img", { src: member.avatarUrl, alt: member.name, className: "h-full w-full object-cover" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.User, { className: "h-4 w-4 text-[#78716C]" })) }), (0, jsx_runtime_1.jsxs)("div", { className: "min-w-0 flex-1", children: [(0, jsx_runtime_1.jsx)("p", { className: "truncate text-sm font-semibold text-[#1C1917]", children: member.name }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-0.5 flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("span", { className: `rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${member.type === "COUNTER"
                                                                    ? "bg-[#14532D]/10 text-[#14532D]"
                                                                    : "bg-[#E5E2DC] text-[#57534E]"}`, children: member.type }), (0, jsx_runtime_1.jsx)("span", { className: "truncate text-[11px] text-[#78716C]", children: member.branch.name })] })] })] }, member.id));
                                })) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-8 rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsx)("div", { className: "mb-5 flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DC] pb-4", children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-4", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#E5E2DC] bg-[#FAF9F6]", children: avatarUrl ? ((0, jsx_runtime_1.jsx)("img", { src: avatarUrl, alt: name || "Staff Avatar", className: "h-full w-full object-cover" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.User, { className: "h-7 w-7 text-[#78716C]" })) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-lg font-bold text-[#1C1917]", children: selectedId === "NEW"
                                                        ? "New Staff Member"
                                                        : name || "Staff Profile" }), (0, jsx_runtime_1.jsx)("span", { className: `mt-1 inline-block rounded px-2 py-0.5 text-[11px] font-bold uppercase ${type === "COUNTER"
                                                        ? "bg-[#14532D]/10 text-[#14532D]"
                                                        : "bg-[#E5E2DC] text-[#57534E]"}`, children: type })] })] }) }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSave, className: "space-y-4", children: [(0, jsx_runtime_1.jsx)(ImageUploadField_1.ImageUploadField, { bucket: "staffAvatars", value: avatarUrl, onChange: setAvatarUrl, label: "Profile Avatar (Optional)", helperText: "Upload staff photo to EdgeStore staffAvatars bucket" }), (0, jsx_runtime_1.jsxs)("div", { className: "grid gap-4 sm:grid-cols-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Full Name *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: name, onChange: (e) => setName(e.target.value), placeholder: "Ariful Islam", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Phone Number *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: phone, onChange: (e) => setPhone(e.target.value), placeholder: "+880 1711-234567", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Role Type *" }), (0, jsx_runtime_1.jsxs)("select", { value: type, onChange: (e) => setType(e.target.value), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]", children: [(0, jsx_runtime_1.jsx)("option", { value: "COUNTER", children: "Counter (Login Enabled)" }), (0, jsx_runtime_1.jsx)("option", { value: "GENERAL", children: "General (Roster Only)" })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Designation" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: designation, onChange: (e) => setDesignation(e.target.value), placeholder: "Senior Cashier / Waiter / Chef", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Home Address" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: homeAddress, onChange: (e) => setHomeAddress(e.target.value), placeholder: "Plot 12, Road 3, Sector 10, Mirpur, Dhaka", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Notes" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: notes, onChange: (e) => setNotes(e.target.value), placeholder: "Morning shift / Emergency contact", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Branch Transfer *" }), (0, jsx_runtime_1.jsxs)("select", { value: branchId, onChange: (e) => setBranchId(e.target.value), required: true, className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]", children: [branches.length === 0 && ((0, jsx_runtime_1.jsx)("option", { value: "", children: "No active branches available" })), branches.map((b) => ((0, jsx_runtime_1.jsx)("option", { value: b.id, children: b.name }, b.id)))] }), (0, jsx_runtime_1.jsxs)("p", { className: "mt-1 flex items-center gap-1 text-[11px] text-[#78716C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Info, { className: "h-3 w-3" }), "Transferring a staff member preserves who handled past orders."] })] }), selectedId !== "NEW" && ((0, jsx_runtime_1.jsxs)("label", { className: "inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#1C1917]", children: [(0, jsx_runtime_1.jsx)("input", { type: "checkbox", checked: isActive, onChange: (e) => setIsActive(e.target.checked), className: "accent-[#14532D]" }), "Staff Active (uncheck to suspend profile & login access)"] })), type === "COUNTER" && ((0, jsx_runtime_1.jsxs)("div", { className: "rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-4 space-y-3", children: [(0, jsx_runtime_1.jsx)("p", { className: "text-xs font-semibold text-[#14532D]", children: "Counter POS Login Credentials" }), (0, jsx_runtime_1.jsxs)("div", { className: "grid gap-3 sm:grid-cols-2", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: ["Login Email ", needsInitialCredentials ? "*" : ""] }), (0, jsx_runtime_1.jsx)("input", { type: "email", required: needsInitialCredentials, value: email, onChange: (e) => setEmail(e.target.value), placeholder: "cashier@kacchibhai.com", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: needsInitialCredentials
                                                                    ? "Initial Password *"
                                                                    : "New Password (leave blank to keep)" }), (0, jsx_runtime_1.jsx)("input", { type: "password", required: needsInitialCredentials, minLength: needsInitialCredentials ? 6 : undefined, value: password, onChange: (e) => setPassword(e.target.value), placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] })] })] })), formError && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]", children: formError })), formSuccess && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#14532D]/30 bg-[#14532D]/5 px-3 py-2 text-xs font-medium text-[#14532D]", children: formSuccess })), (0, jsx_runtime_1.jsx)("div", { className: "flex justify-end pt-2", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.98 }, type: "submit", disabled: saving, className: "inline-flex items-center gap-2 rounded-lg bg-[#C2410C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#C2410C]/90 disabled:opacity-60", children: [saving && (0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-4 w-4 animate-spin" }), selectedId === "NEW" ? "Create Staff Member" : "Save Changes"] }) })] })] })] })] }));
}
//# sourceMappingURL=StaffProfilesView.js.map