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
exports.LoginView = LoginView;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
function LoginView() {
    const { tenant, login } = (0, TenantAuthContext_1.useTenantAuth)();
    const [email, setEmail] = (0, react_1.useState)("");
    const [password, setPassword] = (0, react_1.useState)("");
    const [showPassword, setShowPassword] = (0, react_1.useState)(false);
    const [submitting, setSubmitting] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    if (!tenant)
        return null;
    const domainBadge = process.env.NEXT_PUBLIC_APP_DOMAIN?.trim() || tenant.subdomain;
    async function handleSubmit(e) {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await login(email, password);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to sign in");
        }
        finally {
            setSubmitting(false);
        }
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "grid min-h-screen grid-cols-1 lg:grid-cols-2", children: [(0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, x: -16 }, animate: { opacity: 1, x: 0 }, transition: { duration: 0.4, ease: "easeOut" }, className: "flex flex-col items-center justify-center border-b border-[#E5E2DC] bg-[#F4F2ED] px-8 py-12 text-center lg:border-b-0 lg:border-r", children: [(0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { scale: 0.92, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { duration: 0.35, delay: 0.08 }, className: "mb-5 flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white p-2", children: (0, jsx_runtime_1.jsx)("img", { src: tenant.logo, alt: tenant.name, className: "h-full w-full object-contain" }) }), (0, jsx_runtime_1.jsx)("h1", { className: "text-3xl font-bold tracking-tight text-[#1C1917]", children: tenant.name }), (0, jsx_runtime_1.jsxs)("p", { className: "mt-2 max-w-sm text-sm text-[#57534E]", children: ["HQ: ", tenant.hqAddress] }), tenant.slogan && ((0, jsx_runtime_1.jsx)("p", { className: "mt-1.5 max-w-sm text-sm italic text-[#57534E]", children: tenant.slogan })), (0, jsx_runtime_1.jsxs)("div", { className: "mt-5 inline-flex items-center rounded-full border border-[#14532D]/20 bg-[#14532D]/10 px-4 py-1 text-xs font-medium text-[#14532D]", children: ["Tenant ID: ", domainBadge] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex items-center justify-center bg-[#FAF9F6] px-6 py-12", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.4, delay: 0.1, ease: "easeOut" }, className: "w-full max-w-md rounded-2xl border border-[#E5E2DC] bg-white p-8 shadow-sm", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-6 text-center", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-2xl font-bold tracking-tight text-[#1C1917]", children: "Welcome back" }), (0, jsx_runtime_1.jsxs)("p", { className: "mt-1 text-sm text-[#78716C]", children: ["Sign in to manage ", tenant.name] })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSubmit, className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1.5 block text-xs font-medium text-[#1C1917]", children: "Email Address" }), (0, jsx_runtime_1.jsx)("input", { type: "email", required: true, value: email, onChange: (e) => setEmail(e.target.value), placeholder: "admin@kacchibhai.com", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] outline-none transition focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1.5 block text-xs font-medium text-[#1C1917]", children: "Password" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative", children: [(0, jsx_runtime_1.jsx)("input", { type: showPassword ? "text" : "password", required: true, value: password, onChange: (e) => setPassword(e.target.value), placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#1C1917] outline-none transition focus:border-[#14532D]" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setShowPassword((prev) => !prev), className: "absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917]", "aria-label": "Toggle password visibility", children: showPassword ? ((0, jsx_runtime_1.jsx)(lucide_react_1.EyeOff, { className: "h-4 w-4" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.Eye, { className: "h-4 w-4" })) })] })] }), error && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0, y: -4 }, animate: { opacity: 1, y: 0 }, className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]", children: error })), (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.99 }, type: "submit", disabled: submitting, className: "flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]/90 disabled:opacity-60", children: [submitting && (0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-4 w-4 animate-spin" }), "Sign in to Dashboard"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-5 flex items-center justify-center gap-1.5 text-xs font-medium text-[#C2410C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.AlertCircle, { className: "h-3.5 w-3.5" }), (0, jsx_runtime_1.jsx)("span", { children: "Authorized ADMIN & COUNTER only" })] })] }) })] }));
}
//# sourceMappingURL=LoginView.js.map