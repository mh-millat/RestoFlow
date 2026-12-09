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
exports.CounterPosView = CounterPosView;
const jsx_runtime_1 = require("react/jsx-runtime");
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const api_1 = require("@/lib/api");
const format_1 = require("@/lib/format");
const TenantAuthContext_1 = require("@/context/TenantAuthContext");
const PAYMENT_LABELS = [
    { key: "CASH", label: "Cash" },
    { key: "BKASH", label: "bKash" },
    { key: "NAGAD", label: "Nagad" },
    { key: "CARD", label: "Card" },
];
function CounterPosView() {
    const { tenant, user } = (0, TenantAuthContext_1.useTenantAuth)();
    const isCounter = user?.role === "COUNTER";
    const [subMode, setSubMode] = (0, react_1.useState)("pos");
    const [branches, setBranches] = (0, react_1.useState)([]);
    const [selectedBranchId, setSelectedBranchId] = (0, react_1.useState)(user?.branchId ?? "");
    const [tables, setTables] = (0, react_1.useState)([]);
    const [menuItems, setMenuItems] = (0, react_1.useState)([]);
    const [orders, setOrders] = (0, react_1.useState)([]);
    const [loading, setLoading] = (0, react_1.useState)(true);
    // Menu browsing state
    const [search, setSearch] = (0, react_1.useState)("");
    const [categoryFilter, setCategoryFilter] = (0, react_1.useState)("All");
    const [cardSteppers, setCardSteppers] = (0, react_1.useState)({});
    // Checkout state
    const [selectedTableId, setSelectedTableId] = (0, react_1.useState)(null);
    const [customerPhone, setCustomerPhone] = (0, react_1.useState)("");
    const [cart, setCart] = (0, react_1.useState)([]);
    const [paymentInputs, setPaymentInputs] = (0, react_1.useState)({
        CASH: "",
        BKASH: "",
        NAGAD: "",
        CARD: "",
    });
    const [submitting, setSubmitting] = (0, react_1.useState)(false);
    const [checkoutError, setCheckoutError] = (0, react_1.useState)(null);
    // Printable Receipt Modal
    const [receiptModalOrder, setReceiptModalOrder] = (0, react_1.useState)(null);
    // Order History & Void/Refund
    const [orderSearch, setOrderSearch] = (0, react_1.useState)("");
    const [voidModalOrder, setVoidModalOrder] = (0, react_1.useState)(null);
    const [voidStatus, setVoidStatus] = (0, react_1.useState)("VOIDED");
    const [voidReason, setVoidReason] = (0, react_1.useState)("");
    const [voidSubmitting, setVoidSubmitting] = (0, react_1.useState)(false);
    const [voidError, setVoidError] = (0, react_1.useState)(null);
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
                console.error(err);
            }
        }
        loadBranches();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isCounter, user?.branchId]);
    const loadPosData = (0, react_1.useCallback)(async () => {
        if (!selectedBranchId) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const [tablesRes, menuRes, ordersRes] = await Promise.all([
                (0, api_1.apiRequest)(`/api/branches/${selectedBranchId}/tables`),
                (0, api_1.apiRequest)("/api/menu?activeOnly=true"),
                (0, api_1.apiRequest)(`/api/branches/${selectedBranchId}/orders`),
            ]);
            setTables(tablesRes.tables);
            setMenuItems(menuRes.items);
            setOrders(ordersRes.orders);
        }
        catch (err) {
            console.error(err);
        }
        finally {
            setLoading(false);
        }
    }, [selectedBranchId]);
    (0, react_1.useEffect)(() => {
        loadPosData();
    }, [loadPosData]);
    const selectedTable = (0, react_1.useMemo)(() => tables.find((t) => t.id === selectedTableId) ?? null, [tables, selectedTableId]);
    const activeSeatedBooking = (0, react_1.useMemo)(() => {
        if (!selectedTable?.activeBooking)
            return null;
        if (selectedTable.activeBooking.status !== "SEATED")
            return null;
        return selectedTable.activeBooking;
    }, [selectedTable]);
    const categories = (0, react_1.useMemo)(() => {
        const unique = Array.from(new Set(menuItems.map((m) => m.category)));
        return ["All", ...unique];
    }, [menuItems]);
    const filteredMenu = (0, react_1.useMemo)(() => {
        return menuItems.filter((item) => {
            if (categoryFilter !== "All" && item.category !== categoryFilter) {
                return false;
            }
            if (search.trim()) {
                return item.name.toLowerCase().includes(search.toLowerCase());
            }
            return true;
        });
    }, [menuItems, categoryFilter, search]);
    const foodTotal = (0, react_1.useMemo)(() => {
        return Number(cart
            .reduce((sum, entry) => sum + entry.menuItem.basePrice * entry.quantity, 0)
            .toFixed(2));
    }, [cart]);
    const advanceCredited = (0, react_1.useMemo)(() => {
        if (activeSeatedBooking &&
            activeSeatedBooking.feeType === "ADVANCE" &&
            activeSeatedBooking.feeAmount &&
            activeSeatedBooking.feeAmount > 0) {
            return Number(Math.min(foodTotal, activeSeatedBooking.feeAmount).toFixed(2));
        }
        return 0;
    }, [activeSeatedBooking, foodTotal]);
    const netPayable = (0, react_1.useMemo)(() => {
        return Number(Math.max(0, foodTotal - advanceCredited).toFixed(2));
    }, [foodTotal, advanceCredited]);
    const paymentTotal = (0, react_1.useMemo)(() => {
        return Number(PAYMENT_LABELS.reduce((sum, p) => sum + (Number(paymentInputs[p.key]) || 0), 0).toFixed(2));
    }, [paymentInputs]);
    const remainingBalance = Number((netPayable - paymentTotal).toFixed(2));
    const isPaymentBalanced = Math.abs(remainingBalance) <= 0.01;
    function getStepperQty(itemId) {
        return cardSteppers[itemId] ?? 1;
    }
    function setStepperQty(itemId, qty) {
        setCardSteppers((prev) => ({
            ...prev,
            [itemId]: Math.max(1, qty),
        }));
    }
    function handleAddToCart(item) {
        const qtyToAdd = getStepperQty(item.id);
        setCart((prev) => {
            const existing = prev.find((c) => c.menuItem.id === item.id);
            if (existing) {
                return prev.map((c) => c.menuItem.id === item.id
                    ? { ...c, quantity: c.quantity + qtyToAdd }
                    : c);
            }
            return [...prev, { menuItem: item, quantity: qtyToAdd }];
        });
        setStepperQty(item.id, 1);
    }
    function updateCartQty(itemId, delta) {
        setCart((prev) => prev
            .map((c) => c.menuItem.id === itemId
            ? { ...c, quantity: c.quantity + delta }
            : c)
            .filter((c) => c.quantity > 0));
    }
    function quickFillPayment(method) {
        setPaymentInputs({
            CASH: method === "CASH" ? String(netPayable) : "",
            BKASH: method === "BKASH" ? String(netPayable) : "",
            NAGAD: method === "NAGAD" ? String(netPayable) : "",
            CARD: method === "CARD" ? String(netPayable) : "",
        });
    }
    async function handleCheckout() {
        setCheckoutError(null);
        if (cart.length === 0) {
            setCheckoutError("Add at least one menu item before checkout.");
            return;
        }
        if (!isPaymentBalanced) {
            setCheckoutError(`Payment total (${(0, format_1.formatBDT)(paymentTotal)}) must equal Total Payable (${(0, format_1.formatBDT)(netPayable)}).`);
            return;
        }
        const payments = PAYMENT_LABELS.map((p) => ({
            method: p.key,
            amount: Number(paymentInputs[p.key]) || 0,
        })).filter((p) => p.amount > 0);
        if (netPayable === 0 && payments.length === 0) {
            payments.push({ method: "CASH", amount: 0 });
        }
        setSubmitting(true);
        try {
            const res = await (0, api_1.apiRequest)(`/api/branches/${selectedBranchId}/orders`, {
                method: "POST",
                body: JSON.stringify({
                    tableId: selectedTableId ?? undefined,
                    bookingId: activeSeatedBooking?.id ?? undefined,
                    customerPhone: customerPhone.trim() || undefined,
                    items: cart.map((c) => ({
                        menuItemId: c.menuItem.id,
                        quantity: c.quantity,
                    })),
                    payments,
                }),
            });
            setCart([]);
            setCustomerPhone("");
            setSelectedTableId(null);
            setPaymentInputs({ CASH: "", BKASH: "", NAGAD: "", CARD: "" });
            setReceiptModalOrder(res.order);
            await loadPosData();
        }
        catch (err) {
            setCheckoutError(err instanceof Error ? err.message : "Failed to complete checkout");
        }
        finally {
            setSubmitting(false);
        }
    }
    async function handleVoidOrRefund(e) {
        e.preventDefault();
        if (!voidModalOrder)
            return;
        setVoidError(null);
        setVoidSubmitting(true);
        try {
            await (0, api_1.apiRequest)(`/api/orders/${voidModalOrder.id}/void-or-refund`, {
                method: "PATCH",
                body: JSON.stringify({
                    status: voidStatus,
                    reason: voidReason,
                }),
            });
            setVoidModalOrder(null);
            setVoidReason("");
            await loadPosData();
        }
        catch (err) {
            setVoidError(err instanceof Error ? err.message : "Failed to update order");
        }
        finally {
            setVoidSubmitting(false);
        }
    }
    const filteredOrders = (0, react_1.useMemo)(() => {
        if (!orderSearch.trim())
            return orders;
        const q = orderSearch.toLowerCase();
        return orders.filter((o) => o.receiptNumber.toLowerCase().includes(q) ||
            (o.customerPhone ?? "").toLowerCase().includes(q));
    }, [orders, orderSearch]);
    const currentBranchName = branches.find((b) => b.id === selectedBranchId)?.name ??
        user?.branch?.name ??
        "Branch";
    return ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-2", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setSubMode("pos"), className: `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${subMode === "pos"
                                    ? "bg-[#14532D] text-white"
                                    : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.ShoppingBag, { className: "h-3.5 w-3.5" }), "POS Checkout"] }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setSubMode("history"), className: `inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${subMode === "history"
                                    ? "bg-[#14532D] text-white"
                                    : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"}`, children: [(0, jsx_runtime_1.jsx)(lucide_react_1.History, { className: "h-3.5 w-3.5" }), "Orders & Void/Refund (", orders.length, ")"] })] }), !isCounter && branches.length > 0 && ((0, jsx_runtime_1.jsx)("select", { value: selectedBranchId, onChange: (e) => {
                            setSelectedBranchId(e.target.value);
                            setSelectedTableId(null);
                        }, className: "rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] outline-none focus:border-[#14532D]", children: branches.map((b) => ((0, jsx_runtime_1.jsx)("option", { value: b.id, children: b.name }, b.id))) }))] }), subMode === "pos" ? ((0, jsx_runtime_1.jsxs)("div", { className: "space-y-5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center gap-2 rounded-xl border border-[#E5E2DC] bg-white p-3", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setSelectedTableId(null), className: `rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${selectedTableId === null
                                    ? "border-[#14532D] bg-[#14532D] text-white"
                                    : "border-[#E5E2DC] bg-[#FAF9F6] text-[#57534E] hover:border-[#14532D]"}`, children: "Walk-In / Takeaway" }), tables.map((t) => {
                                const isSelected = selectedTableId === t.id;
                                const statusLabel = t.liveStatus === "SEATED"
                                    ? "Seated"
                                    : t.liveStatus === "BOOKED"
                                        ? "Booked"
                                        : "Available";
                                const baseStyle = isSelected
                                    ? "border-[#14532D] bg-[#14532D] text-white"
                                    : t.liveStatus === "SEATED"
                                        ? "border-[#14532D]/40 bg-[#14532D]/10 text-[#14532D]"
                                        : t.liveStatus === "BOOKED"
                                            ? "border-[#C2410C]/40 bg-[#C2410C]/10 text-[#C2410C]"
                                            : "border-[#E5E2DC] bg-[#FAF9F6] text-[#57534E]";
                                return ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setSelectedTableId(t.id), className: `rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${baseStyle}`, children: [t.code, " [", statusLabel, "]"] }, t.id));
                            })] }), (0, jsx_runtime_1.jsxs)("div", { className: "grid gap-5 lg:grid-cols-12", children: [(0, jsx_runtime_1.jsxs)("div", { className: "lg:col-span-7 space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-sm font-bold text-[#1C1917]", children: "Menu Items" }), (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full sm:w-56", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { className: "absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Search active items...", className: "w-full rounded-lg border border-[#E5E2DC] bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#14532D]" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "flex flex-wrap gap-1.5", children: categories.map((cat) => ((0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setCategoryFilter(cat), className: `rounded-full px-3 py-1 text-[11px] font-semibold transition ${categoryFilter === cat
                                                ? "bg-[#14532D] text-white"
                                                : "border border-[#E5E2DC] bg-white text-[#78716C]"}`, children: cat }, cat))) }), loading ? ((0, jsx_runtime_1.jsx)("div", { className: "grid gap-3 sm:grid-cols-2", children: [1, 2, 3, 4].map((n) => ((0, jsx_runtime_1.jsx)("div", { className: "h-28 animate-pulse rounded-xl border border-[#E5E2DC] bg-white" }, n))) })) : filteredMenu.length === 0 ? ((0, jsx_runtime_1.jsx)("div", { className: "rounded-xl border border-dashed border-[#E5E2DC] bg-white p-10 text-center text-xs text-[#78716C]", children: "No active menu items available." })) : ((0, jsx_runtime_1.jsx)("div", { className: "grid gap-3 sm:grid-cols-2", children: filteredMenu.map((item, idx) => {
                                            const qty = getStepperQty(item.id);
                                            return ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.2, delay: idx * 0.02 }, className: "flex flex-col justify-between rounded-xl border border-[#E5E2DC] bg-white p-3.5", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-start gap-3", children: [(0, jsx_runtime_1.jsx)("div", { className: "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5E2DC] bg-[#FAF9F6]", children: item.imageUrl ? ((0, jsx_runtime_1.jsx)("img", { src: item.imageUrl, alt: item.name, className: "h-full w-full object-cover" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.UtensilsCrossed, { className: "h-5 w-5 text-[#14532D]/60" })) }), (0, jsx_runtime_1.jsxs)("div", { className: "min-w-0 flex-1", children: [(0, jsx_runtime_1.jsx)("p", { className: "truncate text-sm font-bold text-[#1C1917]", children: item.name }), (0, jsx_runtime_1.jsx)("p", { className: "text-sm font-bold text-[#C2410C]", children: (0, format_1.formatBDT)(item.basePrice) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-3 flex items-center justify-between gap-2", children: [(0, jsx_runtime_1.jsxs)("div", { className: "inline-flex items-center rounded-lg border border-[#E5E2DC] bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setStepperQty(item.id, qty - 1), className: "px-2 py-1 text-[#57534E] hover:text-[#1C1917]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Minus, { className: "h-3 w-3" }) }), (0, jsx_runtime_1.jsx)("span", { className: "px-2.5 text-xs font-semibold text-[#1C1917]", children: qty }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setStepperQty(item.id, qty + 1), className: "px-2 py-1 text-[#57534E] hover:text-[#1C1917]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-3 w-3" }) })] }), (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.96 }, type: "button", onClick: () => handleAddToCart(item), className: "inline-flex items-center gap-1 rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#14532D]/90", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-3.5 w-3.5" }), "Add"] })] })] }, item.id));
                                        }) }))] }), (0, jsx_runtime_1.jsx)("div", { className: "lg:col-span-5 space-y-4", children: (0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-[#E5E2DC] bg-white p-5 space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between border-b border-[#E5E2DC] pb-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-base font-bold text-[#1C1917]", children: selectedTable
                                                                ? `Table ${selectedTable.code}`
                                                                : "Walk-In Order" }), activeSeatedBooking && ((0, jsx_runtime_1.jsxs)("p", { className: "text-xs font-medium text-[#14532D]", children: ["Seated: ", activeSeatedBooking.customerName, activeSeatedBooking.feeType === "ADVANCE" &&
                                                                    activeSeatedBooking.feeAmount
                                                                    ? ` • Advance: ${(0, format_1.formatBDT)(activeSeatedBooking.feeAmount)}`
                                                                    : ""] }))] }), (0, jsx_runtime_1.jsx)("span", { className: "rounded-full bg-[#FAF9F6] border border-[#E5E2DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#78716C]", children: currentBranchName })] }), (0, jsx_runtime_1.jsx)("div", { children: (0, jsx_runtime_1.jsx)("input", { type: "text", value: customerPhone, onChange: (e) => setCustomerPhone(e.target.value), placeholder: "Customer Phone (Optional)", className: "w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-xs outline-none focus:border-[#14532D]" }) }), (0, jsx_runtime_1.jsx)("div", { className: "max-h-52 space-y-2 overflow-y-auto pr-1", children: (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { initial: false, children: cart.length === 0 ? ((0, jsx_runtime_1.jsx)("p", { className: "py-6 text-center text-xs text-[#78716C]", children: "Select items from the menu to build the bill." })) : (cart.map((entry) => ((0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { layout: true, initial: { opacity: 0, y: 6 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, x: -12 }, className: "flex items-center justify-between gap-2 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-xs", children: [(0, jsx_runtime_1.jsxs)("div", { className: "min-w-0 flex-1", children: [(0, jsx_runtime_1.jsx)("p", { className: "truncate font-semibold text-[#1C1917]", children: entry.menuItem.name }), (0, jsx_runtime_1.jsxs)("p", { className: "text-[11px] text-[#78716C]", children: [(0, format_1.formatBDT)(entry.menuItem.basePrice), " \u00D7", " ", entry.quantity] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => updateCartQty(entry.menuItem.id, -1), className: "rounded border border-[#E5E2DC] bg-white p-1 text-[#57534E]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Minus, { className: "h-3 w-3" }) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => updateCartQty(entry.menuItem.id, 1), className: "rounded border border-[#E5E2DC] bg-white p-1 text-[#57534E]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Plus, { className: "h-3 w-3" }) }), (0, jsx_runtime_1.jsx)("span", { className: "w-16 text-right font-bold text-[#1C1917]", children: (0, format_1.formatBDT)(entry.menuItem.basePrice * entry.quantity) }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => updateCartQty(entry.menuItem.id, -entry.quantity), className: "p-1 text-[#78716C] hover:text-[#C2410C]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.Trash2, { className: "h-3.5 w-3.5" }) })] })] }, entry.menuItem.id)))) }) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1.5 border-t border-[#E5E2DC] pt-3 text-sm", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-xs text-[#57534E]", children: [(0, jsx_runtime_1.jsx)("span", { children: "Subtotal (Food Total)" }), (0, jsx_runtime_1.jsx)("span", { className: "font-semibold text-[#1C1917]", children: (0, format_1.formatBDT)(foodTotal) })] }), advanceCredited > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-xs font-medium text-[#14532D]", children: [(0, jsx_runtime_1.jsx)("span", { children: "Advance Credited" }), (0, jsx_runtime_1.jsxs)("span", { children: ["-", (0, format_1.formatBDT)(advanceCredited)] })] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-base font-bold text-[#1C1917]", children: [(0, jsx_runtime_1.jsx)("span", { children: "Total Payable" }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatBDT)(netPayable) })] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-2.5 border-t border-[#E5E2DC] pt-3", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between", children: [(0, jsx_runtime_1.jsx)("span", { className: "text-xs font-bold text-[#1C1917]", children: "Split Payments" }), (0, jsx_runtime_1.jsxs)("div", { className: "flex gap-1", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => quickFillPayment("CASH"), className: "rounded border border-[#E5E2DC] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#14532D] hover:bg-[#14532D]/10", children: "Full Cash" }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => quickFillPayment("BKASH"), className: "rounded border border-[#E5E2DC] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#C2410C] hover:bg-[#C2410C]/10", children: "Full bKash" })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "grid grid-cols-2 gap-2", children: PAYMENT_LABELS.map((p) => ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 py-1.5", children: [(0, jsx_runtime_1.jsxs)("span", { className: "w-12 text-[11px] font-semibold text-[#57534E]", children: [p.label, ":"] }), (0, jsx_runtime_1.jsx)("input", { type: "number", min: "0", step: "0.01", value: paymentInputs[p.key], onChange: (e) => setPaymentInputs((prev) => ({
                                                                    ...prev,
                                                                    [p.key]: e.target.value,
                                                                })), placeholder: "\u09F30", className: "w-full bg-transparent text-right text-xs font-semibold text-[#1C1917] outline-none" })] }, p.key))) }), (0, jsx_runtime_1.jsxs)("div", { className: "flex items-center justify-between text-[11px]", children: [(0, jsx_runtime_1.jsxs)("span", { className: "text-[#78716C]", children: ["Entered: ", (0, format_1.formatBDT)(paymentTotal)] }), (0, jsx_runtime_1.jsx)("span", { className: `font-semibold ${isPaymentBalanced
                                                                ? "text-[#14532D]"
                                                                : "text-[#C2410C]"}`, children: isPaymentBalanced
                                                                ? "Reconciled"
                                                                : `Remaining: ${(0, format_1.formatBDT)(remainingBalance)}` })] })] }), cart.length > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "rounded-lg border border-dashed border-[#E5E2DC] bg-[#FAF9F6] p-3 text-xs", children: [(0, jsx_runtime_1.jsxs)("p", { className: "text-center font-bold text-[#1C1917]", children: ["Restoflow \u2014 ", tenant?.name] }), (0, jsx_runtime_1.jsx)("p", { className: "text-center text-[10px] text-[#78716C]", children: currentBranchName }), (0, jsx_runtime_1.jsx)("div", { className: "mt-2 space-y-1 border-t border-[#E5E2DC] pt-2", children: cart.map((c) => ((0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[11px] text-[#57534E]", children: [(0, jsx_runtime_1.jsxs)("span", { children: [c.menuItem.name, " \u00D7", c.quantity] }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatBDT)(c.menuItem.basePrice * c.quantity) })] }, c.menuItem.id))) })] })), checkoutError && ((0, jsx_runtime_1.jsx)("div", { className: "rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]", children: checkoutError })), (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.button, { whileTap: { scale: 0.99 }, type: "button", disabled: submitting || cart.length === 0, onClick: handleCheckout, className: "flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#14532D]/90 disabled:opacity-50", children: [submitting ? ((0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-4 w-4 animate-spin" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.Printer, { className: "h-4 w-4" })), "Complete Checkout & Print Receipt"] })] }) })] })] })) : (
            /* Order History & Void/Refund View */
            (0, jsx_runtime_1.jsxs)("div", { className: "rounded-xl border border-[#E5E2DC] bg-white p-5 space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex flex-wrap items-center justify-between gap-3", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("h2", { className: "text-base font-bold text-[#1C1917]", children: "Order History & Void/Refund" }), (0, jsx_runtime_1.jsx)("p", { className: "text-xs text-[#78716C]", children: "Re-print receipts or mark orders VOIDED / REFUNDED with a required reason" })] }), (0, jsx_runtime_1.jsxs)("div", { className: "relative w-full sm:w-64", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Search, { className: "absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" }), (0, jsx_runtime_1.jsx)("input", { type: "text", value: orderSearch, onChange: (e) => setOrderSearch(e.target.value), placeholder: "Search receipt # or phone...", className: "w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] py-2 pl-8 pr-3 text-xs outline-none focus:border-[#14532D]" })] })] }), filteredOrders.length === 0 ? ((0, jsx_runtime_1.jsxs)("div", { className: "py-12 text-center text-xs text-[#78716C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Receipt, { className: "mx-auto mb-2 h-7 w-7 opacity-60" }), "No orders found for this branch."] })) : ((0, jsx_runtime_1.jsx)("div", { className: "overflow-x-auto", children: (0, jsx_runtime_1.jsxs)("table", { className: "w-full text-left text-xs", children: [(0, jsx_runtime_1.jsx)("thead", { children: (0, jsx_runtime_1.jsxs)("tr", { className: "border-b border-[#E5E2DC] text-[#78716C]", children: [(0, jsx_runtime_1.jsx)("th", { className: "py-2.5 pr-4 font-semibold", children: "Receipt #" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2.5 pr-4 font-semibold", children: "Time" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2.5 pr-4 font-semibold", children: "Table" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2.5 pr-4 font-semibold", children: "Items" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2.5 pr-4 font-semibold", children: "Payable" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2.5 pr-4 font-semibold", children: "Payment" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2.5 pr-4 font-semibold", children: "Status" }), (0, jsx_runtime_1.jsx)("th", { className: "py-2.5 text-right font-semibold", children: "Actions" })] }) }), (0, jsx_runtime_1.jsx)("tbody", { className: "divide-y divide-[#E5E2DC]", children: filteredOrders.map((order) => ((0, jsx_runtime_1.jsxs)("tr", { className: "hover:bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsx)("td", { className: "py-3 pr-4 font-bold text-[#1C1917]", children: order.receiptNumber }), (0, jsx_runtime_1.jsx)("td", { className: "py-3 pr-4 text-[#78716C]", children: (0, format_1.formatDhakaDateTime)(order.createdAt) }), (0, jsx_runtime_1.jsx)("td", { className: "py-3 pr-4 text-[#1C1917]", children: order.table?.code ?? "Walk-In" }), (0, jsx_runtime_1.jsx)("td", { className: "py-3 pr-4 text-[#57534E]", children: order.items.reduce((s, i) => s + i.quantity, 0) }), (0, jsx_runtime_1.jsx)("td", { className: "py-3 pr-4 font-bold text-[#1C1917]", children: (0, format_1.formatBDT)(order.netPayable) }), (0, jsx_runtime_1.jsx)("td", { className: "py-3 pr-4 text-[#57534E]", children: order.payments.map((p) => p.method).join(" + ") }), (0, jsx_runtime_1.jsx)("td", { className: "py-3 pr-4", children: (0, jsx_runtime_1.jsx)("span", { className: `rounded-full px-2.5 py-0.5 text-[10px] font-bold ${order.status === "PAID"
                                                        ? "bg-[#14532D]/10 text-[#14532D]"
                                                        : "bg-[#C2410C]/10 text-[#C2410C]"}`, children: order.status }) }), (0, jsx_runtime_1.jsx)("td", { className: "py-3 text-right", children: (0, jsx_runtime_1.jsxs)("div", { className: "inline-flex items-center gap-1.5", children: [(0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => setReceiptModalOrder(order), className: "inline-flex items-center gap-1 rounded border border-[#E5E2DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1C1917] hover:bg-[#FAF9F6]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Printer, { className: "h-3 w-3" }), "Receipt"] }), order.status === "PAID" && ((0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => {
                                                                setVoidError(null);
                                                                setVoidStatus("VOIDED");
                                                                setVoidReason("");
                                                                setVoidModalOrder(order);
                                                            }, className: "inline-flex items-center gap-1 rounded border border-[#C2410C]/30 bg-[#C2410C]/5 px-2.5 py-1 text-[11px] font-medium text-[#C2410C] hover:bg-[#C2410C]/15", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Ban, { className: "h-3 w-3" }), "Void/Refund"] }))] }) })] }, order.id))) })] }) }))] })), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: receiptModalOrder && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-sm rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "printable-receipt space-y-3 text-xs text-[#1C1917]", children: [(0, jsx_runtime_1.jsxs)("div", { className: "text-center space-y-1 border-b border-dashed border-[#E5E2DC] pb-3", children: [tenant?.logo && ((0, jsx_runtime_1.jsx)("img", { src: tenant.logo, alt: tenant.name, className: "mx-auto h-12 w-12 rounded-lg object-contain" })), (0, jsx_runtime_1.jsx)("h3", { className: "text-base font-bold", children: tenant?.name }), (0, jsx_runtime_1.jsxs)("p", { className: "text-[11px] text-[#78716C]", children: ["HQ: ", tenant?.hqAddress] }), (0, jsx_runtime_1.jsxs)("p", { className: "text-[11px] font-semibold", children: ["Branch: ", receiptModalOrder.branch?.name ?? currentBranchName] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[11px] text-[#57534E]", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["Receipt: ", receiptModalOrder.receiptNumber] }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatDhakaDateTime)(receiptModalOrder.createdAt) })] }), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[11px] text-[#57534E]", children: [(0, jsx_runtime_1.jsxs)("span", { children: ["Table: ", receiptModalOrder.table?.code ?? "Walk-In"] }), (0, jsx_runtime_1.jsxs)("span", { children: ["Cashier: ", receiptModalOrder.handledByName] })] }), receiptModalOrder.customerPhone && ((0, jsx_runtime_1.jsxs)("p", { className: "text-[11px] text-[#57534E]", children: ["Phone: ", receiptModalOrder.customerPhone] })), (0, jsx_runtime_1.jsx)("div", { className: "border-y border-dashed border-[#E5E2DC] py-2.5 space-y-1.5", children: receiptModalOrder.items.map((item, idx) => ((0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between", children: [(0, jsx_runtime_1.jsxs)("span", { children: [item.name, " (", (0, format_1.formatBDT)(item.unitPrice), " \u00D7", " ", item.quantity, ")"] }), (0, jsx_runtime_1.jsx)("span", { className: "font-semibold", children: (0, format_1.formatBDT)(item.lineTotal) })] }, idx))) }), (0, jsx_runtime_1.jsxs)("div", { className: "space-y-1", children: [(0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[#57534E]", children: [(0, jsx_runtime_1.jsx)("span", { children: "Food Total" }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatBDT)(receiptModalOrder.foodTotal) })] }), receiptModalOrder.advanceCredited > 0 && ((0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between font-medium text-[#14532D]", children: [(0, jsx_runtime_1.jsx)("span", { children: "Advance Credited" }), (0, jsx_runtime_1.jsxs)("span", { children: ["-", (0, format_1.formatBDT)(receiptModalOrder.advanceCredited)] })] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-sm font-bold", children: [(0, jsx_runtime_1.jsx)("span", { children: "Net Payable" }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatBDT)(receiptModalOrder.netPayable) })] })] }), (0, jsx_runtime_1.jsx)("div", { className: "border-t border-dashed border-[#E5E2DC] pt-2 space-y-1", children: receiptModalOrder.payments.map((p, idx) => ((0, jsx_runtime_1.jsxs)("div", { className: "flex justify-between text-[11px] text-[#57534E]", children: [(0, jsx_runtime_1.jsxs)("span", { className: "inline-flex items-center gap-1", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.CreditCard, { className: "h-3 w-3" }), p.method] }), (0, jsx_runtime_1.jsx)("span", { children: (0, format_1.formatBDT)(p.amount) })] }, idx))) }), receiptModalOrder.status !== "PAID" && ((0, jsx_runtime_1.jsxs)("div", { className: "rounded bg-[#C2410C]/10 p-2 text-center text-[11px] font-bold text-[#C2410C]", children: ["STATUS: ", receiptModalOrder.status, " \u2014", " ", receiptModalOrder.voidOrRefundReason] })), (0, jsx_runtime_1.jsxs)("p", { className: "pt-2 text-center text-[11px] text-[#78716C]", children: ["Thank you for dining with ", tenant?.name, "!"] })] }), (0, jsx_runtime_1.jsxs)("div", { className: "mt-5 flex items-center justify-end gap-2 border-t border-[#E5E2DC] pt-4 no-print", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setReceiptModalOrder(null), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]", children: "Close" }), (0, jsx_runtime_1.jsxs)("button", { type: "button", onClick: () => window.print(), className: "inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.Printer, { className: "h-3.5 w-3.5" }), "Print Receipt"] })] })] }) })) }), (0, jsx_runtime_1.jsx)(framer_motion_1.AnimatePresence, { children: voidModalOrder && ((0, jsx_runtime_1.jsx)(framer_motion_1.motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4", children: (0, jsx_runtime_1.jsxs)(framer_motion_1.motion.div, { initial: { opacity: 0, scale: 0.96, y: 8 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 8 }, className: "w-full max-w-md rounded-xl border border-[#E5E2DC] bg-white p-6", children: [(0, jsx_runtime_1.jsxs)("div", { className: "mb-4 flex items-center justify-between", children: [(0, jsx_runtime_1.jsxs)("h3", { className: "text-base font-bold text-[#1C1917]", children: ["Void / Refund ", voidModalOrder.receiptNumber] }), (0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setVoidModalOrder(null), className: "rounded-lg p-1 text-[#78716C]", children: (0, jsx_runtime_1.jsx)(lucide_react_1.X, { className: "h-4 w-4" }) })] }), (0, jsx_runtime_1.jsxs)("form", { onSubmit: handleVoidOrRefund, className: "space-y-4", children: [(0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Action Type" }), (0, jsx_runtime_1.jsxs)("select", { value: voidStatus, onChange: (e) => setVoidStatus(e.target.value), className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#C2410C]", children: [(0, jsx_runtime_1.jsx)("option", { value: "VOIDED", children: "VOIDED" }), (0, jsx_runtime_1.jsx)("option", { value: "REFUNDED", children: "REFUNDED" })] })] }), (0, jsx_runtime_1.jsxs)("div", { children: [(0, jsx_runtime_1.jsx)("label", { className: "mb-1 block text-xs font-medium text-[#1C1917]", children: "Required Reason *" }), (0, jsx_runtime_1.jsx)("textarea", { required: true, minLength: 3, rows: 3, value: voidReason, onChange: (e) => setVoidReason(e.target.value), placeholder: "Customer cancelled / wrong item billed...", className: "w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#C2410C]" })] }), voidError && ((0, jsx_runtime_1.jsxs)("div", { className: "flex items-start gap-2 rounded-lg border border-[#C2410C]/40 bg-[#C2410C]/10 px-3 py-2 text-xs font-medium text-[#C2410C]", children: [(0, jsx_runtime_1.jsx)(lucide_react_1.AlertTriangle, { className: "mt-0.5 h-4 w-4 shrink-0" }), (0, jsx_runtime_1.jsx)("span", { children: voidError })] })), (0, jsx_runtime_1.jsxs)("div", { className: "flex justify-end gap-2 pt-2", children: [(0, jsx_runtime_1.jsx)("button", { type: "button", onClick: () => setVoidModalOrder(null), className: "rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]", children: "Cancel" }), (0, jsx_runtime_1.jsxs)("button", { type: "submit", disabled: voidSubmitting, className: "inline-flex items-center gap-1.5 rounded-lg bg-[#C2410C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C2410C]/90 disabled:opacity-60", children: [voidSubmitting ? ((0, jsx_runtime_1.jsx)(lucide_react_1.Loader2, { className: "h-3.5 w-3.5 animate-spin" })) : ((0, jsx_runtime_1.jsx)(lucide_react_1.CheckCircle2, { className: "h-3.5 w-3.5" })), "Confirm ", voidStatus] })] })] })] }) })) })] }));
}
//# sourceMappingURL=CounterPosView.js.map