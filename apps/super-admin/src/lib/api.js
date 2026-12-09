"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUPER_ADMIN_TOKEN_KEY = void 0;
exports.getStoredToken = getStoredToken;
exports.setStoredToken = setStoredToken;
exports.clearStoredToken = clearStoredToken;
exports.apiRequest = apiRequest;
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
exports.SUPER_ADMIN_TOKEN_KEY = "restoflow_super_admin_token";
function getStoredToken() {
    if (typeof window === "undefined")
        return null;
    return localStorage.getItem(exports.SUPER_ADMIN_TOKEN_KEY);
}
function setStoredToken(token) {
    localStorage.setItem(exports.SUPER_ADMIN_TOKEN_KEY, token);
}
function clearStoredToken() {
    localStorage.removeItem(exports.SUPER_ADMIN_TOKEN_KEY);
}
async function apiRequest(path, options = {}) {
    const token = getStoredToken();
    const headers = new Headers(options.headers);
    if (!headers.has("Content-Type") && options.body) {
        headers.set("Content-Type", "application/json");
    }
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }
    const res = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const message = data?.error?.message ?? `Request failed with status ${res.status}`;
        throw new Error(message);
    }
    return data;
}
//# sourceMappingURL=api.js.map