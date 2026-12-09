"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metadata = void 0;
exports.default = RootLayout;
const jsx_runtime_1 = require("react/jsx-runtime");
const edgestore_1 = require("@/lib/edgestore");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
require("./globals.css");
exports.metadata = {
    title: "Restoflow — Restaurant Dashboard",
    description: "Single-page restaurant management workspace",
};
function RootLayout({ children, }) {
    return ((0, jsx_runtime_1.jsx)("html", { lang: "en", children: (0, jsx_runtime_1.jsx)("body", { className: "min-h-screen bg-[#FAF9F6] text-[#1C1917] antialiased", children: (0, jsx_runtime_1.jsx)(edgestore_1.EdgeStoreProvider, { children: (0, jsx_runtime_1.jsx)(TenantAuthContext_1.TenantAuthProvider, { children: children }) }) }) }));
}
//# sourceMappingURL=layout.js.map