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
exports.DashboardFinanceView = DashboardFinanceView;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const api_1 = require("@/lib/api");
const format_1 = require("@/lib/format");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
function getTodayDhakaDate() {
    const now = new Date();
    const dhaka = new Date(now.getTime() + 6 * 60 * 60 * 1000);
    return dhaka.toISOString().slice(0, 10);
}
function formatHourLabel(hour) {
    const suffix = hour >= 12 ? "PM" : "AM";
    const h12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${h12}:00 ${suffix}`;
}
function DashboardFinanceView({ mode, }) {
    const { tenant } = (0, TenantAuthContext_1.useTenantAuth)();
    const [branches, setBranches] = (0, react_1.useState)([]);
    const [branchId, setBranchId] = (0, react_1.useState)("all");
    const [period, setPeriod] = (0, react_1.useState)("day");
    const [date, setDate] = (0, react_1.useState)(getTodayDhakaDate);
    const [data, setData] = (0, react_1.useState)(null);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [error, setError] = (0, react_1.useState)(null);
    // Cutoff Hour Modal
    const [cutoffModalOpen, setCutoffModalOpen] = (0, react_1.useState)(false);
    const [cutoffInput, setCutoffInput] = (0, react_1.useState)(tenant?.cutoffHour ?? 4);
    const [savingCutoff, setSavingCutoff] = (0, react_1.useState)(false);
    // Receipt Preview Modal
    const [selectedOrder, setSelectedOrder] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => {
        (0, api_1.apiRequest)("/api/branches?includeArchived=true")
            .then((res) => setBranches(res.branches))
            .catch(console.error);
    }, []);
    const loadSummary = (0, react_1.useCallback)(async () => {
        setLoading(true);
        setError(null);
        try {
            const params = new URLSearchParams({
                branchId,
                period,
                date,
            });
            const res = await (0, api_1.apiRequest)(`/api/finance/summary?${params.toString()}`);
            setData(res);
            setCutoffInput(res.window.cutoffHour);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load financial summary");
        }
        finally {
            setLoading(false);
        }
    }, [branchId, period, date]);
    (0, react_1.useEffect)(() => {
        loadSummary();
    }, [loadSummary]);
    async function handleSaveCutoff(e) {
        e.preventDefault();
        setSavingCutoff(true);
        try {
            await (0, api_1.apiRequest)("/api/tenant/settings", {
                method: "PATCH",
                body: JSON.stringify({ cutoffHour: Number(cutoffInput) }),
            });
            setCutoffModalOpen(false);
            await loadSummary();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update cutoff hour");
        }
        finally {
            setSavingCutoff(false);
        }
    }
    const paymentBars = (0, react_1.useMemo)(() => {
        const totals = data?.summary.paymentMethodTotals ?? {
            CASH: 0,
            BKASH: 0,
            NAGAD: 0,
            CARD: 0,
        };
        const entries = [
            { key: "CASH", label: "Cash", value: totals.CASH, color: "#14532D" },
            { key: "BKASH", label: "bKash", value: totals.BKASH, color: "#C2410C" },
            { key: "NAGAD", label: "Nagad", value: totals.NAGAD, color: "#D97706" },
            { key: "CARD", label: "Card", value: totals.CARD, color: "#334155" },
        ];
        const maxVal = Math.max(1, ...entries.map((e) => e.value));
        return entries.map((e) => ({
            ...e,
            pct: Math.round((e.value / maxVal) * 100),
        }));
    }, [data]);
    const activeBranchLabel = branchId === "all"
        ? `${tenant?.name ?? "All"} (All Branches)`
        : branches.find((b) => b.id === branchId)?.name ?? "Branch";
    return ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h1", { className: "text-xl font-bold text-[#1C1917]", children: mode === "dashboard"
                                    ? `Dashboard Overview — ${activeBranchLabel}`
                                    : `Financial Reports — ${activeBranchLabel}` }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#78716C]", children: data?.window
                                    ? `Window: ${(0, format_1.formatDhakaDateTime)(data.window.startAt)} → ${(0, format_1.formatDhakaDateTime)(data.window.endAt)}`
                                    : "Asia/Dhaka business-day financial aggregation" })] }), mode === "reports" && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => window.print(), className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90 no-print", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Printer, { className: "h-3.5 w-3.5" }), "Print Statement"] }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2DC] bg-white p-3.5 no-print", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2.5", children: [(0, jsx_runtime_1.jsxs)("select", { value: branchId, onChange: (e) => setBranchId(e.target.value), className: "rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#1C1917] outline-none focus:border-[#14532D]", children: [(0, jsx_runtime_1.jsx)("option", { value: "all", children: "All Branches (Incl. Archived)" }), branches.map((b) => ((0, jsx_runtime_1.jsxs)("option", { value: b.id, children: [b.name, b.isArchived ? " (Archived)" : ""] }, b.id)))] }), (0, jsx_runtime_1.jsx)("div", { className: "inline-flex rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-0.5", children: ["day", "week", "month"].map((p) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setPeriod(p), className: `rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${period === p
                                        ? "bg-[#14532D] text-white"
                                        : "text-[#78716C] hover:text-[#1C1917]"}`, children: p }, p))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2.5", children: [(0, jsx_runtime_1.jsx)("input", { type: "date", value: date, onChange: (e) => setDate(e.target.value), className: "rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] outline-none focus:border-[#14532D]" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setCutoffModalOpen(true), className: "inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#14532D] hover:border-[#14532D]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Clock, { className: "h-3.5 w-3.5" }), "Asia/Dhaka (Cutoff:", " ", formatHourLabel(data?.window.cutoffHour ?? tenant?.cutoffHour ?? 4), ")", (0, jsx_runtime_1.jsx)(lucide_react_1.Settings2, { className: "h-3 w-3 opacity-70" })] })] })] }), error && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-4 py-3 text-xs font-medium text-[#C2410C]", children: error })), (0, jsx_runtime_1.jsx)("div", { className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4", children: [
                    {
                        title: "Gross Sales",
                        value: (0, format_1.formatBDT)(data?.summary.grossPaidSales ?? 0),
                        pill: `Collected: ${(0, format_1.formatBDT)(data?.summary.netCollectedSales ?? 0)}`,
                        pillClass: "bg-[#14532D]/10 text-[#14532D]",
                    },
                    {
                        title: "Orders",
                        value: String(data?.summary.paidOrderCount ?? 0),
                        pill: `Voided: ${data?.summary.voided.count ?? 0} · Refunded: ${data?.summary.refunded.count ?? 0}`,
                        pillClass: (data?.summary.voided.count ?? 0) +
                            (data?.summary.refunded.count ?? 0) >
                            0
                            ? "bg-[#C2410C]/10 text-[#C2410C]"
                            : "bg-[#14532D]/10 text-[#14532D]",
                    },
                    {
                        title: "Avg Order Value",
                        value: (0, format_1.formatBDT)(data?.summary.averageOrderValue ?? 0),
                        pill: "Paid orders avg",
                        pillClass: "bg-[#14532D]/10 text-[#14532D]",
                    },
                    {
                        title: "Booking Fees",
                        value: (0, format_1.formatBDT)(data?.summary.bookingFees.totalCollected ?? 0),
                        pill: `Adv: ${(0, format_1.formatBDT)(data?.summary.bookingFees.advanceTotal ?? 0)} · Chg: ${(0, format_1.formatBDT)(data?.summary.bookingFees.chargeTotal ?? 0)}`,
                        pillClass: "bg-[#C2410C]/10 text-[#C2410C]",
                    },
                ].map((kpi, idx) => ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.25, delay: idx * 0.05 }, className: "rounded-xl border border-[#E5E2DC] bg-white p-5", children: [(0, jsx_runtime_1.jsx)("p", { className: "text-xs font-medium text-[#78716C]", children: kpi.title }), loading ? ((0, jsx_runtime_1.jsx)("div", { className: "mt-2 h-8 w-28 animate-pulse rounded bg-[#FAF9F6]" })) : ((0, jsx_runtime_1.jsx)("p", { className: "mt-1.5 text-2xl font-bold tracking-tight text-[#1C1917]", children: kpi.value })), (0, jsx_runtime_1.jsx)("span", { className: `mt-2.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${kpi.pillClass}`, children: kpi.pill })] }, kpi.title))) }), (0, jsx_runtime_1.jsxs)("div", { className: "grid gap-5 lg:grid-cols-12", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-5 rounded-xl border border-[#E5E2DC] bg-white p-5", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-sm font-bold text-[#1C1917]", children: "Payment Method Revenue" }), (0, jsx_runtime_1.jsx)("p", { className: "text-[11px] text-[#78716C]", children: "Split-payment reconciled totals for paid orders" }), (0, jsx_runtime_1.jsx)("div", { className: "mt-6 flex h-56 items-end justify-around gap-4 border-b border-[#E5E2DC] px-2 pb-2", children: paymentBars.map((bar) => ((0, jsx_runtime_1.jsxs)("div", { className: "flex flex-1 flex-col items-center justify-end h-full", children: [(0, jsx_runtime_1.jsx)("span", { className: "mb-1.5 text-[11px] font-bold text-[#1C1917]", children: (0, format_1.formatBDT)(bar.value) }), (0, jsx_runtime_1.jsx)("div", { className: "flex w-full max-w-[52px] flex-1 items-end", children: (0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { height: 0 }, animate: { height: `${Math.max(4, bar.pct)}%` }, transition: { duration: 0.45, ease: "easeOut" }, style: { backgroundColor: bar.color }, className: "w-full rounded-t-md" }) })] }, bar.key))) }), (0, jsx_runtime_1.jsx)("div", { className: "mt-2 flex justify-around gap-4 px-2", children: paymentBars.map((bar) => ((0, jsx_runtime_1.jsx)("span", { className: "flex-1 text-center text-xs font-medium text-[#57534E]", children: bar.label }, bar.key))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 rounded-xl border border-[#E5E2DC] bg-white p-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-3 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-sm font-bold text-[#1C1917]", children: "Recent Orders" }), (0, jsx_runtime_1.jsx)("span", { className: "text-[11px] text-[#78716C]", children: "Click a row to view receipt" })] }), loading ? ((0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: [1, 2, 3, 4].map((n) => ((0, jsx_runtime_1.jsx)("div", { className: "h-10 animate-pulse rounded bg-[#FAF9F6]" }, n))) })) : !data || data.recentOrders.length === 0 ? ((0, jsx_runtime_1.jsx)("p", { className: "py-12 text-center text-xs text-[#78716C]", children: "No orders recorded in this business window." })) : ((0, jsx_runtime_1.jsx)("div", { className: "overflow-x-auto max-h-72 overflow-y-auto", children: (0, jsx_runtime_1.jsxs)("table", { className: "w-full text-left text-xs", children: [(0, jsx_runtime_1.jsx)("thead", { children: (0, jsx_runtime_1.jsxs)("tr", { className: "border-b border-[#E5E2DC] text-[#78716C]", children: [(0, jsx_runtime_1.jsx)("th", { className: "py-2 pr-3 font-semibold", children: "Receipt #" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2 pr-3 font-semibold", children: "Branch" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2 pr-3 font-semibold", children: "Items" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2 pr-3 font-semibold", children: "Total" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2 pr-3 font-semibold", children: "Payment" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2 font-semibold", children: "Status" })] }) }), (0, jsx_runtime_1.jsx)("tbody", { className: "divide-y divide-[#E5E2DC]", children: data.recentOrders.map((order) => ((0, jsx_runtime_1.jsxs)("tr", { onClick: () => setSelectedOrder(order), className: "cursor-pointer transition hover:bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsx)("td", { className: "py-2.5 pr-3 font-bold text-[#1C1917]", children: order.receiptNumber }), (0, jsx_runtime_1.jsx)("td", { className: "py-2.5 pr-3 text-[#57534E]", children: order.branch?.name ?? "Branch" }), (0, jsx_runtime_1.jsx)("td", { className: "py-2.5 pr-3 text-[#57534E]", children: order.items.reduce((s, i) => s + i.quantity, 0) }), (0, jsx_runtime_1.jsx)("td", { className: "py-2.5 pr-3 font-semibold text-[#1C1917]", children: (0, format_1.formatBDT)(order.foodTotal) }), (0, jsx_runtime_1.jsx)("td", { className: "py-2.5 pr-3 text-[#57534E]", children: order.payments.map((p) => p.method).join(" + ") }), (0, jsx_runtime_1.jsx)("td", { className: "py-2.5", children: (0, jsx_runtime_1.jsx)("span", { className: `rounded-full px-2 py-0.5 text-[10px] font-bold ${order.status === "PAID"
                                                                ? "bg-[#14532D]/10 text-[#14532D]"
                                                                : "bg-[#C2410C]/10 text-[#C2410C]"}`, children: order.status === "PAID" ? "COMPLETED" : order.status }) })] }, order.id))) })] }) }))] })] }), mode === "reports" && data && ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, className: "rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-5", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-base font-bold text-[#1C1917]", children: "Detailed Financial Statement" }), (0, jsx_runtime_1.jsxs)("div", { className: "grid gap-6 md:grid-cols-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5 text-xs", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-bold text-[#14532D] uppercase tracking-wide", children: "Revenue & Deductions" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between border-b border-[#E5E2DC] py-1.5", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#57534E]", children: ["Gross Paid Food Sales (", data.summary.paidOrderCount, " orders)"] }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#1C1917]", children: (0, format_1.formatBDT)(data.summary.grossFoodSales) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between border-b border-[#E5E2DC] py-1.5", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-[#57534E]", children: "Net Collected at Counter (after Advance credits)" }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#14532D]", children: (0, format_1.formatBDT)(data.summary.netCollectedSales) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between border-b border-[#E5E2DC] py-1.5", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#C2410C]", children: ["Voided Orders Excluded (", data.summary.voided.count, ")"] }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#C2410C]", children: (0, format_1.formatBDT)(data.summary.voided.total) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between border-b border-[#E5E2DC] py-1.5", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#C2410C]", children: ["Refunded Orders Excluded (", data.summary.refunded.count, ")"] }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#C2410C]", children: (0, format_1.formatBDT)(data.summary.refunded.total) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5 text-xs", children: [(0, jsx_runtime_1.jsx)("h3", { className: "font-bold text-[#14532D] uppercase tracking-wide", children: "Booking Fees (ADVANCE vs CHARGE)" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between border-b border-[#E5E2DC] py-1.5", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#57534E]", children: ["Advance Booking Credits (", data.summary.bookingFees.advanceCount, ")"] }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#14532D]", children: (0, format_1.formatBDT)(data.summary.bookingFees.advanceTotal) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between border-b border-[#E5E2DC] py-1.5", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#57534E]", children: ["Standalone Booking Charges (", data.summary.bookingFees.chargeCount, ")"] }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#C2410C]", children: (0, format_1.formatBDT)(data.summary.bookingFees.chargeTotal) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between border-b border-[#E5E2DC] py-1.5", children: [(0, jsx_runtime_1.jsx)("span", { className: "font-semibold text-[#1C1917]", children: "Total Booking Fees Collected" }), (0, jsx_runtime_1.jsx)("span", { className: "font-bold text-[#1C1917]", children: (0, format_1.formatBDT)(data.summary.bookingFees.totalCollected) })] })] })] })] })), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: cutoffModalOpen && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-sm rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-4 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-[#1C1917]", children: "Business-Day Cutoff Hour" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setCutoffModalOpen(false), className: "rounded-lg p-1 text-[#78716C]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { className: "h-4 w-4" }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleSaveCutoff, className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Cutoff Hour (Asia/Dhaka, 0\u201323)" }), (0, jsx_runtime_1.jsx)("input", { type: "number", min: 0, max: 23, required: true, value: cutoffInput, onChange: (e) => setCutoffInput(Number(e.target.value)), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" }), (0, jsx_runtime_1.jsx)("p", { className: "mt-1 text-[11px] text-[#78716C]", children: "Default 4 (4:00 AM): sales at 12:30 AM belong to the previous business day." })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setCutoffModalOpen(false), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]", children: "Cancel" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: savingCutoff, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60", children: [savingCutoff && ((0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-3.5 w-3.5 animate-spin" })), "Save Cutoff"] })] })] })] }) })) }), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: selectedOrder && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-sm rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "printable-receipt space-y-3 text-xs text-[#1C1917]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-center space-y-1 border-b border-dashed border-[#E5E2DC] pb-3", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold", children: tenant?.name }), (0, jsx_runtime_1.jsxs)("p", { className: "text-[11px] text-[#78716C]", children: ["Branch: ", selectedOrder.branch?.name ?? "Branch"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[11px] text-[#57534E]", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["Receipt: ", selectedOrder.receiptNumber] }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatDhakaDateTime)(selectedOrder.createdAt) })] }), (0, jsx_runtime_1.jsx)("div", { className: "border-y border-dashed border-[#E5E2DC] py-2 space-y-1", children: selectedOrder.items.map((item, idx) => ((0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between", children: [(0, jsx_runtime_1.jsxs)("span", { children: [item.name, " \u00D7", item.quantity] }), (0, jsx_runtime_1.jsx)("span", { className: "font-semibold", children: (0, format_1.formatBDT)(item.lineTotal) })] }, idx))) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between", children: [(0, jsx_runtime_1.jsx)("span", { children: "Food Total" }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatBDT)(selectedOrder.foodTotal) })] }), selectedOrder.advanceCredited > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[#14532D]", children: [(0, jsx_runtime_1.jsx)("span", { children: "Advance Credited" }), (0, jsx_runtime_1.jsxs)("span", { children: ["-", (0, format_1.formatBDT)(selectedOrder.advanceCredited)] })] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-sm font-bold", children: [(0, jsx_runtime_1.jsx)("span", { children: "Net Payable" }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatBDT)(selectedOrder.netPayable) })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "border-t border-dashed border-[#E5E2DC] pt-2 space-y-1", children: selectedOrder.payments.map((p, idx) => ((0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[11px] text-[#57534E]", children: [(0, jsx_runtime_1.jsxs)("span", { className: "inline-flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.CreditCard, { className: "h-3 w-3" }), p.method] }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatBDT)(p.amount) })] }, idx))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-5 flex justify-end gap-2 border-t border-[#E5E2DC] pt-4 no-print", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setSelectedOrder(null), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]", children: "Close" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => window.print(), className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Printer, { className: "h-3.5 w-3.5" }), "Print"] })] })] }) })) })] }));
}
//# sourceMappingURL=DashboardFinanceView.js.map