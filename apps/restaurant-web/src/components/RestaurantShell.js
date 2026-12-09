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
exports.RestaurantShell = RestaurantShell;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
const BranchesView_1 = require("@/components/views/BranchesView");
const CounterPosView_1 = require("@/components/views/CounterPosView");
const DashboardFinanceView_1 = require("@/components/views/DashboardFinanceView");
const MenuItemsView_1 = require("@/components/views/MenuItemsView");
const StaffProfilesView_1 = require("@/components/views/StaffProfilesView");
const TablesBookingsView_1 = require("@/components/views/TablesBookingsView");
const ADMIN_NAV = [
    { id: "dashboard", label: "Dashboard", icon: lucide_react_1.LayoutDashboard },
    { id: "branches", label: "Branches", icon: lucide_react_1.GitBranch },
    { id: "staff", label: "Staff & Profiles", icon: lucide_react_1.Users },
    { id: "menu", label: "Menu Items", icon: lucide_react_1.UtensilsCrossed },
    { id: "bookings", label: "Tables & Bookings", icon: lucide_react_1.CalendarClock },
    { id: "finance", label: "Financial Reports", icon: lucide_react_1.BarChart3 },
];
function ComingSoonView({ title, description, }) {
    return ((0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-[#E5E2DC] bg-white p-10 text-center", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-lg font-bold text-[#1C1917]", children: title }), (0, jsx_runtime_1.jsx)("p", { className: "mt-2 text-sm text-[#78716C]", children: description })] }));
}
function RestaurantShell() {
    const { tenant, user, logout } = (0, TenantAuthContext_1.useTenantAuth)();
    const [adminTab, setAdminTab] = (0, react_1.useState)("dashboard");
    const [counterTab, setCounterTab] = (0, react_1.useState)("pos");
    if (!tenant || !user)
        return null;
    if (user.role === "COUNTER") {
        return ((0, jsx_runtime_1.jsxs)("div", { className: "min-h-screen bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsx)("header", { className: "border-b border-[#E5E2DC] bg-white px-6 py-3", children: (0, jsx_runtime_1.jsxs)("div", { className: "mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-3", children: [(0, jsx_runtime_1.jsx)("img", { src: tenant.logo, alt: tenant.name, className: "h-8 w-8 rounded-md border border-[#E5E2DC] object-contain" }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#1C1917]", children: "Restoflow" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[#E5E2DC]", children: "|" }), (0, jsx_runtime_1.jsxs)("span", { className: "text-sm font-semibold text-[#14532D]", children: [counterTab === "pos"
                                                ? "Counter POS & Tables"
                                                : "Tables & Bookings", " ", "\u2014 ", user.branch?.name ?? "Branch"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setCounterTab("pos"), className: `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${counterTab === "pos"
                                            ? "bg-[#14532D] text-white"
                                            : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.ShoppingBag, { className: "h-3.5 w-3.5" }), "Counter POS"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setCounterTab("bookings"), className: `inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${counterTab === "bookings"
                                            ? "bg-[#14532D] text-white"
                                            : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.CalendarClock, { className: "h-3.5 w-3.5" }), "Tables & Bookings"] }), (0, jsx_runtime_1.jsx)("span", { className: "ml-2 hidden rounded-full bg-[#14532D]/10 px-3 py-1 text-xs font-medium text-[#14532D] sm:inline-block", children: user.staffProfile?.name ?? user.email }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: logout, className: "inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#78716C] hover:text-[#C2410C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.LogOut, { className: "h-3.5 w-3.5" }), "Sign Out"] })] })] }) }), (0, jsx_runtime_1.jsx)("main", { className: "mx-auto max-w-7xl px-6 py-6", children: (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { mode: "wait", children: (0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.2 }, children: counterTab === "pos" ? ((0, jsx_runtime_1.jsx)(CounterPosView_1.CounterPosView, {})) : ((0, jsx_runtime_1.jsx)(TablesBookingsView_1.TablesBookingsView, {})) }, counterTab) }) })] }));
    }
    // ADMIN Role: Deep Forest Green (#14532D) Left Sidebar Shell
    return ((0, jsx_runtime_1.jsxs)("div", { className: "flex min-h-screen bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsxs)("aside", { className: "flex w-64 shrink-0 flex-col justify-between bg-[#14532D] p-4 text-white", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-6 flex items-center gap-3 px-2 pt-1", children: [(0, jsx_runtime_1.jsx)("img", { src: tenant.logo, alt: tenant.name, className: "h-9 w-9 rounded-lg bg-white object-contain p-0.5" }), (0, jsx_runtime_1.jsxs)("div", { className: "min-w-0", children: [(0, jsx_runtime_1.jsx)("span", { className: "block truncate text-base font-bold tracking-tight", children: "Restoflow" }), (0, jsx_runtime_1.jsx)("span", { className: "block truncate text-[11px] text-white/75", children: tenant.name })] })] }), (0, jsx_runtime_1.jsx)("nav", { className: "space-y-1", children: ADMIN_NAV.map((item) => {
                                    const Icon = item.icon;
                                    const isActive = adminTab === item.id;
                                    return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setAdminTab(item.id), className: `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${isActive
                                            ? "bg-[#C2410C] text-white"
                                            : "text-white/80 hover:bg-white/10 hover:text-white"}`, children: [(0, jsx_runtime_1.jsx)(Icon, { className: "h-4 w-4 shrink-0" }), item.label] }, item.id));
                                }) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2 border-t border-white/15 pt-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "px-2", children: [(0, jsx_runtime_1.jsx)("p", { className: "truncate text-xs font-semibold text-white", children: user.email }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-white/70", children: "ADMIN" })] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: logout, className: "flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/20", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.LogOut, { className: "h-3.5 w-3.5" }), "Sign Out"] })] })] }), (0, jsx_runtime_1.jsx)("main", { className: "flex-1 overflow-x-hidden p-6 lg:p-8", children: (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { mode: "wait", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.2 }, children: [adminTab === "branches" && (0, jsx_runtime_1.jsx)(BranchesView_1.BranchesView, {}), adminTab === "staff" && (0, jsx_runtime_1.jsx)(StaffProfilesView_1.StaffProfilesView, {}), adminTab === "dashboard" && ((0, jsx_runtime_1.jsx)(DashboardFinanceView_1.DashboardFinanceView, { mode: "dashboard" })), adminTab === "menu" && (0, jsx_runtime_1.jsx)(MenuItemsView_1.MenuItemsView, {}), adminTab === "bookings" && (0, jsx_runtime_1.jsx)(TablesBookingsView_1.TablesBookingsView, {}), adminTab === "finance" && ((0, jsx_runtime_1.jsx)(DashboardFinanceView_1.DashboardFinanceView, { mode: "reports" }))] }, adminTab) }) })] }));
}
//# sourceMappingURL=RestaurantShell.js.map