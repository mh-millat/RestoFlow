"use client";
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticatedShellPlaceholder = AuthenticatedShellPlaceholder;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
const ADMIN_NAV = [
    { label: "Dashboard", icon: lucide_react_1.LayoutDashboard, active: true },
    { label: "Branches", icon: lucide_react_1.GitBranch, active: false },
    { label: "Staff & Profiles", icon: lucide_react_1.Users, active: false },
    { label: "Menu Items", icon: lucide_react_1.UtensilsCrossed, active: false },
    { label: "Tables & Bookings", icon: lucide_react_1.CalendarClock, active: false },
    { label: "Financial Reports", icon: lucide_react_1.BarChart3, active: false },
];
function AuthenticatedShellPlaceholder() {
    const { tenant, user, logout } = (0, TenantAuthContext_1.useTenantAuth)();
    if (!tenant || !user)
        return null;
    if (user.role === "COUNTER") {
        return ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, className: "min-h-screen bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsx)("header", { className: "border-b border-[#E5E2DC] bg-white px-6 py-3.5", children: (0, jsx_runtime_1.jsxs)("div", { className: "mx-auto flex max-w-7xl items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("img", { src: tenant.logo, alt: tenant.name, className: "h-8 w-8 rounded-md border border-[#E5E2DC] object-contain" }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#1C1917]", children: "Restoflow" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#E5E2DC]", children: "|" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-sm font-semibold text-[#14532D]", children: ["Counter POS & Tables \u2014 ", user.branch?.name ?? "Branch"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsxs)("span", { className: "rounded-full bg-[#14532D]/10 px-3 py-1 text-xs font-medium text-[#14532D]", children: [user.staffProfile?.name ?? user.email, " (COUNTER)"] }), (0, jsx_runtime_1.jsxs)("button", { onClick: logout, className: "inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#78716C] hover:text-[#C2410C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.LogOut, { className: "h-3.5 w-3.5" }), "Sign Out"] })] })] }) }), (0, jsx_runtime_1.jsx)("main", { className: "mx-auto max-w-3xl px-6 py-16 text-center", children: (0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-[#E5E2DC] bg-white p-10", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.ShoppingBag, { className: "mx-auto mb-3 h-10 w-10 text-[#14532D]" }), (0, jsx_runtime_1.jsx)("h2", { className: "text-xl font-bold text-[#1C1917]", children: "Counter POS Shell Ready" }), (0, jsx_runtime_1.jsxs)("p", { className: "mt-2 text-sm text-[#78716C]", children: ["Signed in to ", (0, jsx_runtime_1.jsx)("strong", { children: tenant.name }), " (", user.branch?.name ?? "Assigned Branch", "). Counter POS & Table Bookings views will be connected in upcoming phases."] })] }) })] }));
    }
    return ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, className: "flex min-h-screen bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsxs)("aside", { className: "flex w-64 shrink-0 flex-col justify-between bg-[#14532D] p-4 text-white", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-6 flex items-center gap-3 px-2 pt-1", children: [(0, jsx_runtime_1.jsx)("img", { src: tenant.logo, alt: tenant.name, className: "h-9 w-9 rounded-lg bg-white object-contain p-0.5" }), (0, jsx_runtime_1.jsx)("span", { className: "text-lg font-bold tracking-tight", children: "Restoflow" })] }), (0, jsx_runtime_1.jsx)("nav", { className: "space-y-1", children: ADMIN_NAV.map((item) => {
                                    const Icon = item.icon;
                                    return ((0, jsx_runtime_1.jsxs)("div", { className: `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${item.active
                                            ? "bg-[#C2410C] text-white"
                                            : "text-white/80 hover:bg-white/10"}`, children: [(0, jsx_runtime_1.jsx)(Icon, { className: "h-4 w-4" }), item.label] }, item.label));
                                }) })] }), (0, jsx_runtime_1.jsxs)("button", { onClick: logout, className: "flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/20", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.LogOut, { className: "h-3.5 w-3.5" }), "Sign Out (", user.email, ")"] })] }), (0, jsx_runtime_1.jsx)("main", { className: "flex-1 p-8", children: (0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-[#E5E2DC] bg-white p-10 text-center", children: [(0, jsx_runtime_1.jsxs)("h2", { className: "text-xl font-bold text-[#1C1917]", children: ["Dashboard Overview \u2014 ", tenant.name] }), (0, jsx_runtime_1.jsxs)("p", { className: "mt-2 text-sm text-[#78716C]", children: ["Authenticated as ", (0, jsx_runtime_1.jsx)("strong", { children: "ADMIN" }), " (", user.email, "). Branch, Staff, Menu, POS, Bookings, and Financial Reports modules will be wired in Phases 3\u20135."] })] }) })] }));
}
//# sourceMappingURL=AuthenticatedShellPlaceholder.js.map