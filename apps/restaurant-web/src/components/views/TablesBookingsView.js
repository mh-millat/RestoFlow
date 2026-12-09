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
exports.TablesBookingsView = TablesBookingsView;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const api_1 = require("@/lib/api");
const format_1 = require("@/lib/format");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
function TablesBookingsView() {
    const { user } = (0, TenantAuthContext_1.useTenantAuth)();
    const isCounter = user?.role === "COUNTER";
    const [branches, setBranches] = (0, react_1.useState)([]);
    const [selectedBranchId, setSelectedBranchId] = (0, react_1.useState)(user?.branchId ?? "");
    const [tables, setTables] = (0, react_1.useState)([]);
    const [bookings, setBookings] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(true);
    const [error, setError] = (0, react_1.useState)(null);
    // Add Table Modal
    const [tableModalOpen, setTableModalOpen] = (0, react_1.useState)(false);
    const [tableCode, setTableCode] = (0, react_1.useState)("");
    const [tableCapacity, setTableCapacity] = (0, react_1.useState)("4");
    const [savingTable, setSavingTable] = (0, react_1.useState)(false);
    const [tableError, setTableError] = (0, react_1.useState)(null);
    // New Booking Modal
    const [bookingModalOpen, setBookingModalOpen] = (0, react_1.useState)(false);
    const [bookingTableId, setBookingTableId] = (0, react_1.useState)("");
    const [customerName, setCustomerName] = (0, react_1.useState)("");
    const [customerPhone, setCustomerPhone] = (0, react_1.useState)("");
    const [startAtLocal, setStartAtLocal] = (0, react_1.useState)("");
    const [endAtLocal, setEndAtLocal] = (0, react_1.useState)("");
    const [feeAmount, setFeeAmount] = (0, react_1.useState)("");
    const [feeType, setFeeType] = (0, react_1.useState)("ADVANCE");
    const [savingBooking, setSavingBooking] = (0, react_1.useState)(false);
    const [bookingError, setBookingError] = (0, react_1.useState)(null);
    (0, react_1.useEffect)(() => {
        async function loadBranches() {
            if (isCounter && user?.branchId) {
                setSelectedBranchId(user.branchId);
                return;
            }
            try {
                const res = await (0, api_1.apiRequest)("/api/branches?includeArchived=false");
                setBranches(res.branches);
                if (res.branches.length > 0 && !selectedBranchId) {
                    setSelectedBranchId(res.branches[0].id);
                }
            }
            catch (err) {
                setError(err instanceof Error ? err.message : "Failed to load branches");
            }
        }
        loadBranches();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCounter, user?.branchId]);
    const loadBranchData = (0, react_1.useCallback)(async () => {
        if (!selectedBranchId) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setError(null);
        try {
            const [tablesRes, bookingsRes] = await Promise.all([
                (0, api_1.apiRequest)(`/api/branches/${selectedBranchId}/tables`),
                (0, api_1.apiRequest)(`/api/branches/${selectedBranchId}/bookings`),
            ]);
            setTables(tablesRes.tables);
            setBookings(bookingsRes.bookings);
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to load tables & bookings");
        }
        finally {
            setLoading(false);
        }
    }, [selectedBranchId]);
    (0, react_1.useEffect)(() => {
        loadBranchData();
    }, [loadBranchData]);
    async function handleCreateTable(e) {
        e.preventDefault();
        setTableError(null);
        setSavingTable(true);
        try {
            await (0, api_1.apiRequest)(`/api/branches/${selectedBranchId}/tables`, {
                method: "POST",
                body: JSON.stringify({
                    code: tableCode,
                    capacity: Number(tableCapacity),
                }),
            });
            setTableModalOpen(false);
            setTableCode("");
            setTableCapacity("4");
            await loadBranchData();
        }
        catch (err) {
            setTableError(err instanceof Error ? err.message : "Failed to create table");
        }
        finally {
            setSavingTable(false);
        }
    }
    function openNewBookingModal() {
        setBookingTableId(tables[0]?.id ?? "");
        setCustomerName("");
        setCustomerPhone("");
        setStartAtLocal("");
        setEndAtLocal("");
        setFeeAmount("");
        setFeeType("ADVANCE");
        setBookingError(null);
        setBookingModalOpen(true);
    }
    async function handleCreateBooking(e) {
        e.preventDefault();
        setBookingError(null);
        setSavingBooking(true);
        try {
            const startIso = new Date(startAtLocal).toISOString();
            const endIso = endAtLocal ? new Date(endAtLocal).toISOString() : undefined;
            const numericFee = feeAmount ? Number(feeAmount) : undefined;
            await (0, api_1.apiRequest)(`/api/branches/${selectedBranchId}/bookings`, {
                method: "POST",
                body: JSON.stringify({
                    tableId: bookingTableId,
                    customerName,
                    customerPhone,
                    startAt: startIso,
                    ...(endIso ? { endAt: endIso } : {}),
                    ...(numericFee && numericFee > 0
                        ? { feeAmount: numericFee, feeType }
                        : {}),
                }),
            });
            setBookingModalOpen(false);
            await loadBranchData();
        }
        catch (err) {
            setBookingError(err instanceof Error ? err.message : "Failed to create booking");
        }
        finally {
            setSavingBooking(false);
        }
    }
    async function handleStatusTransition(bookingId, status) {
        setError(null);
        try {
            await (0, api_1.apiRequest)(`/api/bookings/${bookingId}/status`, {
                method: "PATCH",
                body: JSON.stringify({ status }),
            });
            await loadBranchData();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Failed to update booking status");
        }
    }
    return ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h1", { className: "text-xl font-bold text-[#1C1917]", children: "Tables & Bookings" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#78716C]", children: "Manage dining tables, live seating status, and overlap-checked phone bookings" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-3", children: [!isCounter && branches.length > 0 && ((0, jsx_runtime_1.jsx)("select", { value: selectedBranchId, onChange: (e) => setSelectedBranchId(e.target.value), className: "rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] outline-none focus:border-[#14532D]", children: branches.map((b) => ((0, jsx_runtime_1.jsx)("option", { value: b.id, children: b.name }, b.id))) })), (0, jsx_runtime_1.jsxs)("button", { type: "button", disabled: !selectedBranchId, onClick: () => {
                                    setTableError(null);
                                    setTableModalOpen(true);
                                }, className: "inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] transition hover:bg-[#FAF9F6] disabled:opacity-50", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-3.5 w-3.5" }), "Add Table"] }), (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.98 }, type: "button", disabled: !selectedBranchId || tables.length === 0, onClick: openNewBookingModal, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14532D]/90 disabled:opacity-50", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-4 w-4" }), "New Booking"] })] })] }), error && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-4 py-3 text-xs font-medium text-[#C2410C]", children: error })), (0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-[#E5E2DC] bg-white p-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-3 flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("h2", { className: "text-sm font-bold text-[#1C1917]", children: ["Dining Tables (", tables.length, ")"] }), (0, jsx_runtime_1.jsx)("span", { className: "text-[11px] text-[#78716C]", children: "Live branch table status" })] }), loading ? ((0, jsx_runtime_1.jsx)("div", { className: "h-12 animate-pulse rounded-lg bg-[#FAF9F6]" })) : tables.length === 0 ? ((0, jsx_runtime_1.jsx)("p", { className: "py-4 text-center text-xs text-[#78716C]", children: "No dining tables configured for this branch yet. Click \u201CAdd Table\u201D to set up T-01, T-02, etc." })) : ((0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap gap-2.5", children: tables.map((t) => {
                            const badgeStyle = t.liveStatus === "SEATED"
                                ? "border-[#14532D] bg-[#14532D]/10 text-[#14532D]"
                                : t.liveStatus === "BOOKED"
                                    ? "border-[#C2410C]/40 bg-[#C2410C]/10 text-[#C2410C]"
                                    : "border-[#E5E2DC] bg-[#FAF9F6] text-[#57534E]";
                            return ((0, jsx_runtime_1.jsxs)("div", { className: `inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${badgeStyle}`, children: [(0, jsx_runtime_1.jsxs)("span", { children: [t.code, " [", t.liveStatus === "SEATED"
                                                ? "Seated"
                                                : t.liveStatus === "BOOKED"
                                                    ? "Booked"
                                                    : "Available", "]"] }), (0, jsx_runtime_1.jsxs)("span", { className: "inline-flex items-center gap-0.5 text-[11px] opacity-75", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Users, { className: "h-3 w-3" }), t.capacity] })] }, t.id));
                        }) }))] }), (0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-[#E5E2DC] bg-white p-5", children: [(0, jsx_runtime_1.jsx)("h2", { className: "mb-4 text-sm font-bold text-[#1C1917]", children: "Phone Bookings & Seating" }), loading ? ((0, jsx_runtime_1.jsx)("div", { className: "space-y-2", children: [1, 2].map((n) => ((0, jsx_runtime_1.jsx)("div", { className: "h-16 animate-pulse rounded-lg bg-[#FAF9F6]" }, n))) })) : bookings.length === 0 ? ((0, jsx_runtime_1.jsxs)("div", { className: "py-10 text-center text-xs text-[#78716C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.CalendarClock, { className: "mx-auto mb-2 h-7 w-7 opacity-60" }), "No bookings recorded for this branch yet."] })) : ((0, jsx_runtime_1.jsx)("div", { className: "space-y-2.5", children: bookings.map((b, idx) => ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.2, delay: idx * 0.03 }, className: "flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-3.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2", children: [(0, jsx_runtime_1.jsx)("span", { className: "rounded bg-[#14532D] px-2 py-0.5 text-xs font-bold text-white", children: b.table?.code ?? "Table" }), (0, jsx_runtime_1.jsx)("span", { className: "text-sm font-bold text-[#1C1917]", children: b.customerName }), (0, jsx_runtime_1.jsxs)("span", { className: "inline-flex items-center gap-1 text-xs text-[#78716C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Phone, { className: "h-3 w-3" }), b.customerPhone] }), (0, jsx_runtime_1.jsx)("span", { className: `rounded-full px-2.5 py-0.5 text-[11px] font-bold ${b.status === "SEATED"
                                                        ? "bg-[#14532D]/15 text-[#14532D]"
                                                        : b.status === "BOOKED"
                                                            ? "bg-[#C2410C]/15 text-[#C2410C]"
                                                            : b.status === "COMPLETED"
                                                                ? "bg-[#E5E2DC] text-[#1C1917]"
                                                                : "bg-[#E5E2DC]/60 text-[#78716C]"}`, children: b.status })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-3 text-xs text-[#78716C]", children: [(0, jsx_runtime_1.jsxs)("span", { children: [(0, format_1.formatDhakaDateTime)(b.startAt), " \u2192", " ", (0, format_1.formatDhakaDateTime)(b.endAt)] }), b.feeAmount && b.feeAmount > 0 && ((0, jsx_runtime_1.jsxs)("span", { className: `rounded px-2 py-0.5 text-[11px] font-semibold ${b.feeType === "ADVANCE"
                                                        ? "bg-[#14532D]/10 text-[#14532D]"
                                                        : "bg-[#C2410C]/10 text-[#C2410C]"}`, children: [b.feeType, ": ", (0, format_1.formatBDT)(b.feeAmount)] }))] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [b.status === "BOOKED" && ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => handleStatusTransition(b.id, "SEATED"), className: "inline-flex items-center gap-1 rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D]/90", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { className: "h-3.5 w-3.5" }), "Seat Guest"] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleStatusTransition(b.id, "CANCELLED"), className: "rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#C2410C] hover:bg-[#C2410C]/5", children: "Cancel" })] })), b.status === "SEATED" && ((0, jsx_runtime_1.jsxs)(jsx_runtime_1.Fragment, { children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleStatusTransition(b.id, "COMPLETED"), className: "rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D]/90", children: "Complete" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => handleStatusTransition(b.id, "CANCELLED"), className: "rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#C2410C] hover:bg-[#C2410C]/5", children: "Cancel" })] }))] })] }, b.id))) }))] }), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: tableModalOpen && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-sm rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-4 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-[#1C1917]", children: "Add Dining Table" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setTableModalOpen(false), className: "rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { className: "h-4 w-4" }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateTable, className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Table Code *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: tableCode, onChange: (e) => setTableCode(e.target.value), placeholder: "T-01", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Seating Capacity *" }), (0, jsx_runtime_1.jsx)("input", { type: "number", required: true, min: 1, value: tableCapacity, onChange: (e) => setTableCapacity(e.target.value), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), tableError && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]", children: tableError })), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setTableModalOpen(false), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]", children: "Cancel" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: savingTable, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60", children: [savingTable && ((0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-3.5 w-3.5 animate-spin" })), "Create Table"] })] })] })] }) })) }), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: bookingModalOpen && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-md rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-4 flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold text-[#1C1917]", children: "New Phone Booking" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setBookingModalOpen(false), className: "rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { className: "h-4 w-4" }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleCreateBooking, className: "space-y-3.5", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Select Table *" }), (0, jsx_runtime_1.jsx)("select", { required: true, value: bookingTableId, onChange: (e) => setBookingTableId(e.target.value), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]", children: tables.map((t) => ((0, jsx_runtime_1.jsxs)("option", { value: t.id, children: [t.code, " (", t.capacity, " seats)"] }, t.id))) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Customer Name *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: customerName, onChange: (e) => setCustomerName(e.target.value), placeholder: "Tariq Hasan", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Customer Phone *" }), (0, jsx_runtime_1.jsx)("input", { type: "text", required: true, value: customerPhone, onChange: (e) => setCustomerPhone(e.target.value), placeholder: "+880 17...", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Start Time *" }), (0, jsx_runtime_1.jsx)("input", { type: "datetime-local", required: true, value: startAtLocal, onChange: (e) => setStartAtLocal(e.target.value), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "End Time (Optional)" }), (0, jsx_runtime_1.jsx)("input", { type: "datetime-local", value: endAtLocal, onChange: (e) => setEndAtLocal(e.target.value), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs outline-none focus:border-[#14532D]" }), (0, jsx_runtime_1.jsx)("p", { className: "mt-0.5 text-[10px] text-[#78716C]", children: "Default: 90 mins if blank" })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid grid-cols-2 gap-3 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Fee Amount (\u09F3 Optional)" }), (0, jsx_runtime_1.jsx)("input", { type: "number", min: "0", step: "1", value: feeAmount, onChange: (e) => setFeeAmount(e.target.value), placeholder: "500", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#14532D]" })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Fee Type" }), (0, jsx_runtime_1.jsxs)("select", { value: feeType, onChange: (e) => setFeeType(e.target.value), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#14532D]", children: [(0, jsx_runtime_1.jsx)("option", { value: "ADVANCE", children: "ADVANCE (Credited)" }), (0, jsx_runtime_1.jsx)("option", { value: "CHARGE", children: "CHARGE (Standalone)" })] })] })] }), bookingError && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-start gap-2 rounded-lg border border-[#C2410C]/40 bg-[#C2410C]/10 px-3 py-2.5 text-xs font-medium text-[#C2410C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.AlertTriangle, { className: "mt-0.5 h-4 w-4 shrink-0" }), (0, jsx_runtime_1.jsx)("span", { children: bookingError })] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setBookingModalOpen(false), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]", children: "Cancel" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: savingBooking, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60", children: [savingBooking && ((0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-3.5 w-3.5 animate-spin" })), "Confirm Booking"] })] })] })] }) })) })] }));
}
//# sourceMappingURL=TablesBookingsView.js.map