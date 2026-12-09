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
exports.default = SuperAdminDashboardPage;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const navigation_1 = require("next/navigation");
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const ImageUploadField_1 = require("@/components/ImageUploadField");
const api_1 = require("@/lib/api");
function SuperAdminDashboardPage() {
    const router = (0, navigation_1.useRouter)();
    const [authChecking, setAuthChecking] = (0, react_1.useState)(true);
    const [userEmail, setUserEmail] = (0, react_1.useState)("");
    const [tenants, setTenants] = (0, react_1.useState)([]);
    const [loadingTenants, setLoadingTenants] = (0, react_1.useState)(true);
    // Create Tenant Form State
    const [logo, setLogo] = (0, react_1.useState)("");
    const [name, setName] = (0, react_1.useState)("");
    const [hqAddress, setHqAddress] = (0, react_1.useState)("");
    const [subdomain, setSubdomain] = (0, react_1.useState)("");
    const [slogan, setSlogan] = (0, react_1.useState)("");
    const [cutoffHour, setCutoffHour] = (0, react_1.useState)(4);
    const [creatingTenant, setCreatingTenant] = (0, react_1.useState)(false);
    const [tenantError, setTenantError] = (0, react_1.useState)(null);
    const [tenantSuccess, setTenantSuccess] = (0, react_1.useState)(null);
    // Copy Tenant ID feedback
    const [copiedId, setCopiedId] = (0, react_1.useState)(null);
    // Create Initial Admin Modal State
    const [adminModalTenant, setAdminModalTenant] = (0, react_1.useState)(null);
    const [adminEmail, setAdminEmail] = (0, react_1.useState)("");
    const [adminPassword, setAdminPassword] = (0, react_1.useState)("");
    const [creatingAdmin, setCreatingAdmin] = (0, react_1.useState)(false);
    const [adminError, setAdminError] = (0, react_1.useState)(null);
    async function fetchTenants() {
        setLoadingTenants(true);
        try {
            const data = await (0, api_1.apiRequest)("/api/super-admin/tenants");
            setTenants(data.tenants);
        }
        catch (err) {
            console.error(err);
        }
        finally {
            setLoadingTenants(false);
        }
    }
    (0, react_1.useEffect)(() => {
        const token = (0, api_1.getStoredToken)();
        if (!token) {
            router.replace("/login");
            return;
        }
        (0, api_1.apiRequest)("/api/auth/me")
            .then((res) => {
            if (res.user.role !== "SUPER_ADMIN") {
                (0, api_1.clearStoredToken)();
                router.replace("/login");
                return;
            }
            setUserEmail(res.user.email);
            setAuthChecking(false);
            fetchTenants();
        })
            .catch(() => {
            (0, api_1.clearStoredToken)();
            router.replace("/login");
        });
    }, [router]);
    async function handleCreateTenant(e) {
        e.preventDefault();
        setTenantError(null);
        setTenantSuccess(null);
        if (!logo) {
            setTenantError("Please upload a restaurant logo via EdgeStore.");
            return;
        }
        setCreatingTenant(true);
        try {
            await (0, api_1.apiRequest)("/api/super-admin/tenants", {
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
        }
        catch (err) {
            setTenantError(err instanceof Error ? err.message : "Failed to create tenant");
        }
        finally {
            setCreatingTenant(false);
        }
    }
    async function handleCreateAdmin(e) {
        e.preventDefault();
        if (!adminModalTenant)
            return;
        setAdminError(null);
        setCreatingAdmin(true);
        try {
            await (0, api_1.apiRequest)(`/api/super-admin/tenants/${adminModalTenant.id}/admin`, {
                method: "POST",
                body: JSON.stringify({
                    email: adminEmail,
                    password: adminPassword,
                }),
            });
            setAdminModalTenant(null);
            setAdminEmail("");
            setAdminPassword("");
            await fetchTenants();
        }
        catch (err) {
            setAdminError(err instanceof Error ? err.message : "Failed to create admin user");
        }
        finally {
            setCreatingAdmin(false);
        }
    }
    function handleCopyId(id) {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1800);
    }
    function handleLogout() {
        (0, api_1.clearStoredToken)();
        router.replace("/login");
    }
    if (authChecking) {
        return ((0, jsx_runtime_1.jsx)("div", { className: "flex min-h-screen items-center justify-center bg-[#FAF9F6]", children: (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2 text-sm font-medium text-[#78716C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-4 w-4 animate-spin text-[#14532D]" }), "Loading Super Admin Console..."] }) }));
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "min-h-screen bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsx)("header", { className: "border-b border-[#E5E2DC] bg-[#14532D] text-white", children: (0, jsx_runtime_1.jsxs)("div", { className: "mx-auto flex max-w-7xl items-center justify-between px-6 py-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex h-9 w-9 items-center justify-center rounded-lg bg-white/15", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Store, { className: "h-5 w-5 text-white" }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("span", { className: "text-lg font-bold tracking-tight", children: "Restoflow" }), (0, jsx_runtime_1.jsx)("span", { className: "ml-2.5 rounded-full bg-[#C2410C] px-2.5 py-0.5 text-xs font-semibold text-white", children: "Super Admin" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-4", children: [(0, jsx_runtime_1.jsx)("span", { className: "hidden text-xs text-white/80 sm:inline", children: userEmail }), (0, jsx_runtime_1.jsxs)("button", { onClick: handleLogout, className: "inline-flex items-center gap-1.5 rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/20", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.LogOut, { className: "h-3.5 w-3.5" }), "Sign Out"] })] })] }) }), (0, jsx_runtime_1.jsxs)("main", { className: "mx-auto grid max-w-7xl gap-6 px-6 py-8 lg:grid-cols-12", children: [(0, jsx_runtime_1.jsx)(framer_motion_1.motion.section, { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.3 }, className: "lg:col-span-5", children: (0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-5 flex items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D]/10 text-[#14532D]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-4 w-4" }) }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-base font-bold text-[#1C1917]", children: "Provision New Tenant" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#78716C]", children: "Register a restaurant and generate its Tenant ID" })] })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateTenant, className: "space-y-4", children: [(0, jsx_runtime_1.jsx)(ImageUploadField_1.ImageUploadField, { bucket: "tenantLogos", value: logo, onChange: setLogo, label: "Restaurant Logo *", helperText: "Square PNG/JPG logo for login & receipts" }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Restaurant Name *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: name, onChange: (e) => setName(e.target.value), placeholder: "Kacchi Bhai", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Subdomain / App Domain *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: subdomain, onChange: (e) => setSubdomain(e.target.value), placeholder: "kacchibhai.restoflow.app", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "HQ Address *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: hqAddress, onChange: (e) => setHqAddress(e.target.value), placeholder: "Plot 12, Road 3, Sector 10, Mirpur, Dhaka", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-3 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "col-span-2", children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Slogan (Optional)" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: slogan, onChange: (e) => setSlogan(e.target.value), placeholder: "The Authentic Taste of Traditional Feast", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Cutoff Hour" }), (0, jsx_runtime_1.jsx)("input", { type: "number", min: 0, max: 23, value: cutoffHour, onChange: (e) => setCutoffHour(Number(e.target.value)), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] })] }), tenantError && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]", children: tenantError })), tenantSuccess && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#14532D]/30 bg-[#14532D]/5 px-3 py-2 text-xs font-medium text-[#14532D]", children: tenantSuccess })), (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.99 }, type: "submit", disabled: creatingTenant, className: "flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]/90 disabled:opacity-60", children: [creatingTenant && (0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-4 w-4 animate-spin" }), "Create Tenant"] })] })] }) }), (0, jsx_runtime_1.jsxs)("section", { className: "lg:col-span-7 space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-base font-bold text-[#1C1917]", children: "Provisioned Restaurants" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#78716C]", children: "Copy NEXT_PUBLIC_TENANT_ID into each restaurant deployment" })] }), (0, jsx_runtime_1.jsxs)("span", { className: "rounded-full border border-[#E5E2DC] bg-white px-3 py-1 text-xs font-semibold text-[#14532D]", children: [tenants.length, " ", tenants.length === 1 ? "Tenant" : "Tenants"] })] }), loadingTenants ? ((0, jsx_runtime_1.jsx)("div", { className: "space-y-3", children: [1, 2].map((n) => ((0, jsx_runtime_1.jsx)("div", { className: "h-32 animate-pulse rounded-xl border border-[#E5E2DC] bg-white" }, n))) })) : tenants.length === 0 ? ((0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-dashed border-[#E5E2DC] bg-white p-10 text-center", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Building2, { className: "mx-auto mb-2 h-8 w-8 text-[#78716C]" }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm font-medium text-[#1C1917]", children: "No tenants provisioned yet" }), (0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-xs text-[#78716C]", children: "Create your first restaurant tenant using the form on the left." })] })) : ((0, jsx_runtime_1.jsx)("div", { className: "space-y-3", children: tenants.map((tenant, idx) => ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, delay: idx * 0.05 }, className: "rounded-xl border border-[#E5E2DC] bg-white p-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start gap-4", children: [(0, jsx_runtime_1.jsx)("img", { src: tenant.logo, alt: tenant.name, className: "h-14 w-14 shrink-0 rounded-lg border border-[#E5E2DC] object-cover bg-[#FAF9F6]" }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-[#1C1917]", children: tenant.name }), (0, jsx_runtime_1.jsx)("span", { className: "rounded-full bg-[#14532D]/10 px-2.5 py-0.5 text-xs font-medium text-[#14532D]", children: tenant.subdomain })] }), (0, jsx_runtime_1.jsxs)("p", { className: "mt-0.5 text-xs text-[#78716C]", children: ["HQ: ", tenant.hqAddress] }), tenant.slogan && ((0, jsx_runtime_1.jsxs)("p", { className: "mt-0.5 text-xs italic text-[#78716C]", children: ["\u201C", tenant.slogan, "\u201D"] }))] })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                        setAdminError(null);
                                                        setAdminModalTenant(tenant);
                                                    }, className: "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-[#C2410C] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#C2410C]/90", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.UserPlus, { className: "h-3.5 w-3.5" }), "Add Admin"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2DC] pt-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-xs font-medium text-[#78716C]", children: "NEXT_PUBLIC_TENANT_ID:" }), (0, jsx_runtime_1.jsx)("code", { className: "rounded bg-[#FAF9F6] px-2 py-0.5 text-xs font-mono text-[#1C1917] border border-[#E5E2DC]", children: tenant.id }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleCopyId(tenant.id), className: "inline-flex items-center gap-1 rounded border border-[#E5E2DC] bg-white px-2 py-0.5 text-xs font-medium text-[#14532D] hover:bg-[#FAF9F6]", children: copiedId === tenant.id ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Check, { className: "h-3 w-3" }), "Copied"] })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Copy, { className: "h-3 w-3" }), "Copy"] })) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2 text-xs text-[#78716C]", children: [(0, jsx_runtime_1.jsxs)("span", { children: [tenant.branchCount, " branches"] }), (0, jsx_runtime_1.jsx)("span", { children: "\u2022" }), tenant.admins.length > 0 ? ((0, jsx_runtime_1.jsxs)("span", { className: "font-medium text-[#14532D]", children: ["Admin: ", tenant.admins.map((a) => a.email).join(", ")] })) : ((0, jsx_runtime_1.jsx)("span", { className: "font-medium text-[#C2410C]", children: "No Admin created yet" }))] })] })] }, tenant.id))) }))] })] }), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: adminModalTenant && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-md rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-4 flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-[#1C1917]", children: "Create Initial Admin" }), (0, jsx_runtime_1.jsxs)("p", { className: "text-xs text-[#78716C]", children: ["Tenant: ", adminModalTenant.name] })] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setAdminModalTenant(null), className: "rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { className: "h-4 w-4" }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateAdmin, className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Admin Email *" }), (0, jsx_runtime_1.jsx)("input", { type: "email", required: true, value: adminEmail, onChange: (e) => setAdminEmail(e.target.value), placeholder: "owner@kacchibhai.com", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Initial Password *" }), (0, jsx_runtime_1.jsx)("input", { type: "password", required: true, minLength: 6, value: adminPassword, onChange: (e) => setAdminPassword(e.target.value), placeholder: "At least 6 characters", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), adminError && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]", children: adminError })), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-end gap-2 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setAdminModalTenant(null), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C] hover:bg-[#FAF9F6]", children: "Cancel" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: creatingAdmin, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90 disabled:opacity-60", children: [creatingAdmin && ((0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-3.5 w-3.5 animate-spin" })), "Create Admin"] })] })] })] }) })) })] }));
}
//# sourceMappingURL=page.js.map