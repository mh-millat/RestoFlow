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
exports.ImageUploadField = ImageUploadField;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const lucide_react_1 = require("lucide-react");
const edgestore_1 = require("@/lib/edgestore");
const api_1 = require("@/lib/api");
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
async function uploadViaApi(file) {
    const token = (0, api_1.getStoredToken)();
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_URL}/api/uploads`, {
        method: "POST",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        body: formData,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.url) {
        throw new Error(data?.error?.message ?? `Upload failed with status ${res.status}`);
    }
    return data.url;
}
function ImageUploadField({ bucket, value, onChange, label = "Image", helperText = "PNG, JPG, or WEBP up to 4MB", }) {
    const { edgestore } = (0, edgestore_1.useEdgeStore)();
    const inputRef = (0, react_1.useRef)(null);
    const [progress, setProgress] = (0, react_1.useState)(0);
    const [uploading, setUploading] = (0, react_1.useState)(false);
    const [error, setError] = (0, react_1.useState)(null);
    async function handleFileChange(e) {
        const file = e.target.files?.[0];
        if (!file)
            return;
        setError(null);
        setUploading(true);
        setProgress(0);
        try {
            try {
                const res = await edgestore[bucket].upload({
                    file,
                    onProgressChange: (p) => setProgress(p),
                });
                onChange(res.url);
            }
            catch {
                // Fallback to direct API multipart upload if EdgeStore keys are missing/invalid
                setProgress(50);
                const url = await uploadViaApi(file);
                setProgress(100);
                onChange(url);
            }
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to upload image");
        }
        finally {
            setUploading(false);
            if (inputRef.current) {
                inputRef.current.value = "";
            }
        }
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5", children: [label && ((0, jsx_runtime_1.jsx)("label", { className: "block text-sm font-medium text-[#1C1917]", children: label })), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-4 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5E2DC] bg-white", children: value ? ((0, jsx_runtime_1.jsx)("img", { src: value, alt: label, className: "h-full w-full object-cover" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.Image, { className: "h-6 w-6 text-[#78716C]" })) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex-1 min-w-0", children: [(0, jsx_runtime_1.jsx)("input", { ref: inputRef, type: "file", accept: "image/*", onChange: handleFileChange, disabled: uploading, className: "hidden" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => inputRef.current?.click(), disabled: uploading, className: "inline-flex items-center gap-1.5 rounded-md bg-[#14532D] px-3 py-1.5 text-xs font-medium text-white transition hover:bg-[#14532D]/90 disabled:opacity-60", children: uploading ? ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-3.5 w-3.5 animate-spin" }), "Uploading ", progress, "%"] })) : ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Upload, { className: "h-3.5 w-3.5" }), value ? "Replace Image" : "Upload Image"] })) }), value && !uploading && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => onChange(""), className: "inline-flex items-center gap-1 rounded-md border border-[#E5E2DC] bg-white px-2.5 py-1.5 text-xs font-medium text-[#78716C] transition hover:text-[#C2410C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.X, { className: "h-3.5 w-3.5" }), "Remove"] }))] }), (0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-xs text-[#78716C] truncate", children: error ? ((0, jsx_runtime_1.jsx)("span", { className: "text-[#C2410C] font-medium", children: error })) : value ? ("Image uploaded & ready") : (helperText) })] })] })] }));
}
//# sourceMappingURL=ImageUploadField.js.map