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
exports.TenantAuthProvider = TenantAuthProvider;
exports.useTenantAuth = useTenantAuth;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const api_1 = require("@/lib/api");
const TenantAuthContext = (0, react_1.createContext)(null);
function TenantAuthProvider({ children, }) {
    const [tenant, setTenant] = (0, react_1.useState)(null);
    const [user, setUser] = (0, react_1.useState)(null);
    const [booting, setBooting] = (0, react_1.useState)(true);
    const [bootError, setBootError] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => {
        async function boot() {
            setBooting(true);
            setBootError(null);
            const rawTenantId = process.env.NEXT_PUBLIC_TENANT_ID?.trim();
            const validObjectId = rawTenantId && /^[a-fA-F0-9]{24}$/.test(rawTenantId)
                ? rawTenantId
                : undefined;
            const identifier = validObjectId || process.env.NEXT_PUBLIC_APP_DOMAIN?.trim();
            if (!identifier) {
                setBootError("NEXT_PUBLIC_TENANT_ID (or NEXT_PUBLIC_APP_DOMAIN) is not configured in .env.");
                setBooting(false);
                return;
            }
            try {
                const { tenant: bootedTenant } = await (0, api_1.apiRequest)(`/api/public/tenant/${encodeURIComponent(identifier)}`);
                setTenant(bootedTenant);
                const token = (0, api_1.getStoredToken)();
                if (token) {
                    try {
                        const { user: me } = await (0, api_1.apiRequest)("/api/auth/me");
                        if ((me.role === "ADMIN" || me.role === "COUNTER") &&
                            me.tenantId === bootedTenant.id) {
                            setUser(me);
                        }
                        else {
                            (0, api_1.clearStoredToken)();
                        }
                    }
                    catch {
                        (0, api_1.clearStoredToken)();
                    }
                }
            }
            catch (err) {
                setBootError(err instanceof Error
                    ? err.message
                    : "Failed to load restaurant tenant branding");
            }
            finally {
                setBooting(false);
            }
        }
        boot();
    }, []);
    async function login(email, password) {
        if (!tenant) {
            throw new Error("Tenant branding is not loaded.");
        }
        const res = await (0, api_1.apiRequest)("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ email, password }),
        });
        if (res.user.role !== "ADMIN" && res.user.role !== "COUNTER") {
            throw new Error("Authorized ADMIN & COUNTER accounts only.");
        }
        if (res.user.tenantId !== tenant.id) {
            throw new Error(`This account does not belong to ${tenant.name}.`);
        }
        (0, api_1.setStoredToken)(res.token);
        setUser(res.user);
    }
    function logout() {
        (0, api_1.clearStoredToken)();
        setUser(null);
    }
    return ((0, jsx_runtime_1.jsx)(TenantAuthContext.Provider, { value: { tenant, user, booting, bootError, login, logout }, children: children }));
}
function useTenantAuth() {
    const ctx = (0, react_1.useContext)(TenantAuthContext);
    if (!ctx) {
        throw new Error("useTenantAuth must be used inside TenantAuthProvider");
    }
    return ctx;
}
//# sourceMappingURL=TenantAuthContext.js.map