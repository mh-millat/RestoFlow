"use client";
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RestaurantHomePage;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importDefault(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
const LoginView_1 = require("@/components/LoginView");
const RestaurantShell_1 = require("@/components/RestaurantShell");
function RestaurantHomePage() {
    const { tenant, user, booting, bootError } = (0, TenantAuthContext_1.useTenantAuth)();
    if (booting) {
        return ((0, jsx_runtime_1.jsxs)("div", { className: "grid min-h-screen grid-cols-1 lg:grid-cols-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-col items-center justify-center bg-[#F4F2ED] p-12", children: [(0, jsx_runtime_1.jsx)("div", { className: "h-28 w-28 animate-pulse rounded-2xl bg-[#E5E2DC]" }), (0, jsx_runtime_1.jsx)("div", { className: "mt-5 h-7 w-48 animate-pulse rounded bg-[#E5E2DC]" }), (0, jsx_runtime_1.jsx)("div", { className: "mt-3 h-4 w-64 animate-pulse rounded bg-[#E5E2DC]" }), (0, jsx_runtime_1.jsx)("div", { className: "mt-5 h-6 w-52 animate-pulse rounded-full bg-[#E5E2DC]" })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-center bg-[#FAF9F6] p-8", children: (0, jsx_runtime_1.jsx)("div", { className: "h-80 w-full max-w-md animate-pulse rounded-2xl border border-[#E5E2DC] bg-white" }) })] }));
    }
    if (bootError || !tenant) {
        return ((0, jsx_runtime_1.jsx)("div", { className: "flex min-h-screen items-center justify-center bg-[#FAF9F6] p-6", children: (0, jsx_runtime_1.jsxs)("div", { className: "max-w-md rounded-xl border border-[#E5E2DC] bg-white p-8 text-center", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.AlertTriangle, { className: "mx-auto mb-3 h-9 w-9 text-[#C2410C]" }), (0, jsx_runtime_1.jsx)("h1", { className: "text-lg font-bold text-[#1C1917]", children: "Tenant Boot Failed" }), (0, jsx_runtime_1.jsx)("p", { className: "mt-2 text-sm text-[#78716C]", children: bootError ?? "Unable to resolve restaurant tenant." })] }) }));
    }
    return ((0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { mode: "wait", children: user ? ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.25 }, children: (0, jsx_runtime_1.jsx)(RestaurantShell_1.RestaurantShell, {}) }, "authenticated-shell")) : ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.25 }, children: (0, jsx_runtime_1.jsx)(LoginView_1.LoginView, {}) }, "login-view")) }));
}
//# sourceMappingURL=page.js.map