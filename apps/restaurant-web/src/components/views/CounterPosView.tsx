"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  CreditCard,
  History,
  Loader2,
  Minus,
  Plus,
  Printer,
  Receipt,
  Search,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDhakaDateTime } from "@/lib/format";
import { useTenantAuth } from "@/context/TenantAuthContext";
import type { BranchRecord } from "@/components/views/BranchesView";
import type { MenuItemRecord } from "@/components/views/MenuItemsView";
import type { TableRecord } from "@/components/views/TablesBookingsView";

type PaymentMethodKey = "CASH" | "BKASH" | "NAGAD" | "CARD";

interface CartItem {
  menuItem: MenuItemRecord;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  branchId: string;
  tableId: string | null;
  bookingId: string | null;
  handledByName: string;
  receiptNumber: string;
  customerPhone: string | null;
  items: {
    menuItemId: string;
    name: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }[];
  foodTotal: number;
  advanceCredited: number;
  netPayable: number;
  payments: {
    method: PaymentMethodKey;
    amount: number;
  }[];
  status: "PAID" | "VOIDED" | "REFUNDED";
  voidOrRefundReason: string | null;
  createdAt: string;
  branch?: {
    id: string;
    name: string;
    address: string | null;
    phone: string | null;
  };
  table?: {
    id: string;
    code: string;
  } | null;
}

const PAYMENT_LABELS: { key: PaymentMethodKey; label: string }[] = [
  { key: "CASH", label: "Cash" },
  { key: "BKASH", label: "bKash" },
  { key: "NAGAD", label: "Nagad" },
  { key: "CARD", label: "Card" },
];

export function CounterPosView() {
  const { tenant, user } = useTenantAuth();
  const isCounter = user?.role === "COUNTER";

  const [subMode, setSubMode] = useState<"pos" | "history">("pos");
  const [branches, setBranches] = useState<BranchRecord[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    user?.branchId ?? ""
  );

  const [tables, setTables] = useState<TableRecord[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItemRecord[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Menu browsing state
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [cardSteppers, setCardSteppers] = useState<Record<string, number>>({});

  // Checkout state
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [customerPhone, setCustomerPhone] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentInputs, setPaymentInputs] = useState<
    Record<PaymentMethodKey, string>
  >({
    CASH: "",
    BKASH: "",
    NAGAD: "",
    CARD: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Printable Receipt Modal
  const [receiptModalOrder, setReceiptModalOrder] =
    useState<OrderRecord | null>(null);

  // Order History & Void/Refund
  const [orderSearch, setOrderSearch] = useState("");
  const [voidModalOrder, setVoidModalOrder] = useState<OrderRecord | null>(
    null
  );
  const [voidStatus, setVoidStatus] = useState<"VOIDED" | "REFUNDED">("VOIDED");
  const [voidReason, setVoidReason] = useState("");
  const [voidSubmitting, setVoidSubmitting] = useState(false);
  const [voidError, setVoidError] = useState<string | null>(null);

  useEffect(() => {
    async function loadBranches() {
      if (isCounter && user?.branchId) {
        setSelectedBranchId(user.branchId);
        return;
      }
      try {
        const res = await apiRequest<{ branches: BranchRecord[] }>(
          "/api/branches?includeArchived=false"
        );
        setBranches(res.branches);
        if (res.branches.length > 0 && !selectedBranchId) {
          setSelectedBranchId(res.branches[0].id);
        }
      } catch (err) {
        console.error(err);
      }
    }
    loadBranches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCounter, user?.branchId]);

  const loadPosData = useCallback(async () => {
    if (!selectedBranchId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [tablesRes, menuRes, ordersRes] = await Promise.all([
        apiRequest<{ tables: TableRecord[] }>(
          `/api/branches/${selectedBranchId}/tables`
        ),
        apiRequest<{ items: MenuItemRecord[] }>("/api/menu?activeOnly=true"),
        apiRequest<{ orders: OrderRecord[] }>(
          `/api/branches/${selectedBranchId}/orders`
        ),
      ]);
      setTables(tablesRes.tables);
      setMenuItems(menuRes.items);
      setOrders(ordersRes.orders);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [selectedBranchId]);

  useEffect(() => {
    loadPosData();
  }, [loadPosData]);

  const selectedTable = useMemo(
    () => tables.find((t) => t.id === selectedTableId) ?? null,
    [tables, selectedTableId]
  );

  const activeSeatedBooking = useMemo(() => {
    if (!selectedTable?.activeBooking) return null;
    if (selectedTable.activeBooking.status !== "SEATED") return null;
    return selectedTable.activeBooking;
  }, [selectedTable]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(menuItems.map((m) => m.category)));
    return ["All", ...unique];
  }, [menuItems]);

  const filteredMenu = useMemo(() => {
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

  const foodTotal = useMemo(() => {
    return Number(
      cart
        .reduce((sum, entry) => sum + entry.menuItem.basePrice * entry.quantity, 0)
        .toFixed(2)
    );
  }, [cart]);

  const advanceCredited = useMemo(() => {
    if (
      activeSeatedBooking &&
      activeSeatedBooking.feeType === "ADVANCE" &&
      activeSeatedBooking.feeAmount &&
      activeSeatedBooking.feeAmount > 0
    ) {
      return Number(
        Math.min(foodTotal, activeSeatedBooking.feeAmount).toFixed(2)
      );
    }
    return 0;
  }, [activeSeatedBooking, foodTotal]);

  const netPayable = useMemo(() => {
    return Number(Math.max(0, foodTotal - advanceCredited).toFixed(2));
  }, [foodTotal, advanceCredited]);

  const paymentTotal = useMemo(() => {
    return Number(
      PAYMENT_LABELS.reduce(
        (sum, p) => sum + (Number(paymentInputs[p.key]) || 0),
        0
      ).toFixed(2)
    );
  }, [paymentInputs]);

  const remainingBalance = Number((netPayable - paymentTotal).toFixed(2));
  const isPaymentBalanced = Math.abs(remainingBalance) <= 0.01;

  function getStepperQty(itemId: string) {
    return cardSteppers[itemId] ?? 1;
  }

  function setStepperQty(itemId: string, qty: number) {
    setCardSteppers((prev) => ({
      ...prev,
      [itemId]: Math.max(1, qty),
    }));
  }

  function handleAddToCart(item: MenuItemRecord) {
    const qtyToAdd = getStepperQty(item.id);
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItem.id === item.id);
      if (existing) {
        return prev.map((c) =>
          c.menuItem.id === item.id
            ? { ...c, quantity: c.quantity + qtyToAdd }
            : c
        );
      }
      return [...prev, { menuItem: item, quantity: qtyToAdd }];
    });
    setStepperQty(item.id, 1);
  }

  function updateCartQty(itemId: string, delta: number) {
    setCart((prev) =>
      prev
        .map((c) =>
          c.menuItem.id === itemId
            ? { ...c, quantity: c.quantity + delta }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
  }

  function quickFillPayment(method: PaymentMethodKey) {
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
      setCheckoutError(
        `Payment total (${formatBDT(paymentTotal)}) must equal Total Payable (${formatBDT(netPayable)}).`
      );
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
      const res = await apiRequest<{ order: OrderRecord }>(
        `/api/branches/${selectedBranchId}/orders`,
        {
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
        }
      );

      setCart([]);
      setCustomerPhone("");
      setSelectedTableId(null);
      setPaymentInputs({ CASH: "", BKASH: "", NAGAD: "", CARD: "" });
      setReceiptModalOrder(res.order);
      await loadPosData();
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : "Failed to complete checkout"
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVoidOrRefund(e: React.FormEvent) {
    e.preventDefault();
    if (!voidModalOrder) return;
    setVoidError(null);
    setVoidSubmitting(true);

    try {
      await apiRequest(`/api/orders/${voidModalOrder.id}/void-or-refund`, {
        method: "PATCH",
        body: JSON.stringify({
          status: voidStatus,
          reason: voidReason,
        }),
      });
      setVoidModalOrder(null);
      setVoidReason("");
      await loadPosData();
    } catch (err) {
      setVoidError(
        err instanceof Error ? err.message : "Failed to update order"
      );
    } finally {
      setVoidSubmitting(false);
    }
  }

  const filteredOrders = useMemo(() => {
    if (!orderSearch.trim()) return orders;
    const q = orderSearch.toLowerCase();
    return orders.filter(
      (o) =>
        o.receiptNumber.toLowerCase().includes(q) ||
        (o.customerPhone ?? "").toLowerCase().includes(q)
    );
  }, [orders, orderSearch]);

  const currentBranchName =
    branches.find((b) => b.id === selectedBranchId)?.name ??
    user?.branch?.name ??
    "Branch";

  return (
    <div className="space-y-5">
      {/* Sub-header controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSubMode("pos")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              subMode === "pos"
                ? "bg-[#14532D] text-white"
                : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            POS Checkout
          </button>
          <button
            type="button"
            onClick={() => setSubMode("history")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              subMode === "history"
                ? "bg-[#14532D] text-white"
                : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Orders &amp; Void/Refund ({orders.length})
          </button>
        </div>

        {!isCounter && branches.length > 0 && (
          <select
            value={selectedBranchId}
            onChange={(e) => {
              setSelectedBranchId(e.target.value);
              setSelectedTableId(null);
            }}
            className="rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] outline-none focus:border-[#14532D]"
          >
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {subMode === "pos" ? (
        <div className="space-y-5">
          {/* Top Table Bar matching image_45bac5.jpg */}
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E5E2DC] bg-white p-3">
            <button
              type="button"
              onClick={() => setSelectedTableId(null)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                selectedTableId === null
                  ? "border-[#14532D] bg-[#14532D] text-white"
                  : "border-[#E5E2DC] bg-[#FAF9F6] text-[#57534E] hover:border-[#14532D]"
              }`}
            >
              Walk-In / Takeaway
            </button>

            {tables.map((t) => {
              const isSelected = selectedTableId === t.id;
              const statusLabel =
                t.liveStatus === "SEATED"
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

              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTableId(t.id)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${baseStyle}`}
                >
                  {t.code} [{statusLabel}]
                </button>
              );
            })}
          </div>

          {/* Main 2-Column POS Grid matching Bottom-Left screen */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* Left Panel: Menu Items */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-sm font-bold text-[#1C1917]">Menu Items</h2>
                <div className="relative w-full sm:w-56">
                  <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search active items..."
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white py-1.5 pl-8 pr-3 text-xs outline-none focus:border-[#14532D]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      categoryFilter === cat
                        ? "bg-[#14532D] text-white"
                        : "border border-[#E5E2DC] bg-white text-[#78716C]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {loading ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {[1, 2, 3, 4].map((n) => (
                    <div
                      key={n}
                      className="h-28 animate-pulse rounded-xl border border-[#E5E2DC] bg-white"
                    />
                  ))}
                </div>
              ) : filteredMenu.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#E5E2DC] bg-white p-10 text-center text-xs text-[#78716C]">
                  No active menu items available.
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredMenu.map((item, idx) => {
                    const qty = getStepperQty(item.id);
                    return (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.2, delay: idx * 0.02 }}
                        className="flex flex-col justify-between rounded-xl border border-[#E5E2DC] bg-white p-3.5"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#E5E2DC] bg-[#FAF9F6]">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <UtensilsCrossed className="h-5 w-5 text-[#14532D]/60" />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-[#1C1917]">
                              {item.name}
                            </p>
                            <p className="text-sm font-bold text-[#C2410C]">
                              {formatBDT(item.basePrice)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-lg border border-[#E5E2DC] bg-[#FAF9F6]">
                            <button
                              type="button"
                              onClick={() => setStepperQty(item.id, qty - 1)}
                              className="px-2 py-1 text-[#57534E] hover:text-[#1C1917]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-2.5 text-xs font-semibold text-[#1C1917]">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setStepperQty(item.id, qty + 1)}
                              className="px-2 py-1 text-[#57534E] hover:text-[#1C1917]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <motion.button
                            whileTap={{ scale: 0.96 }}
                            type="button"
                            onClick={() => handleAddToCart(item)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-[#14532D]/90"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add
                          </motion.button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Panel: Checkout & Live Receipt Preview */}
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-xl border border-[#E5E2DC] bg-white p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5E2DC] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-[#1C1917]">
                      {selectedTable
                        ? `Table ${selectedTable.code}`
                        : "Walk-In Order"}
                    </h2>
                    {activeSeatedBooking && (
                      <p className="text-xs font-medium text-[#14532D]">
                        Seated: {activeSeatedBooking.customerName}
                        {activeSeatedBooking.feeType === "ADVANCE" &&
                        activeSeatedBooking.feeAmount
                          ? ` • Advance: ${formatBDT(activeSeatedBooking.feeAmount)}`
                          : ""}
                      </p>
                    )}
                  </div>
                  <span className="rounded-full bg-[#FAF9F6] border border-[#E5E2DC] px-2.5 py-0.5 text-[11px] font-semibold text-[#78716C]">
                    {currentBranchName}
                  </span>
                </div>

                {/* Optional Customer Phone */}
                <div>
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Customer Phone (Optional)"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-xs outline-none focus:border-[#14532D]"
                  />
                </div>

                {/* Cart Items */}
                <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
                  <AnimatePresence initial={false}>
                    {cart.length === 0 ? (
                      <p className="py-6 text-center text-xs text-[#78716C]">
                        Select items from the menu to build the bill.
                      </p>
                    ) : (
                      cart.map((entry) => (
                        <motion.div
                          key={entry.menuItem.id}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          className="flex items-center justify-between gap-2 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-2 text-xs"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold text-[#1C1917]">
                              {entry.menuItem.name}
                            </p>
                            <p className="text-[11px] text-[#78716C]">
                              {formatBDT(entry.menuItem.basePrice)} ×{" "}
                              {entry.quantity}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateCartQty(entry.menuItem.id, -1)}
                              className="rounded border border-[#E5E2DC] bg-white p-1 text-[#57534E]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => updateCartQty(entry.menuItem.id, 1)}
                              className="rounded border border-[#E5E2DC] bg-white p-1 text-[#57534E]"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                            <span className="w-16 text-right font-bold text-[#1C1917]">
                              {formatBDT(
                                entry.menuItem.basePrice * entry.quantity
                              )}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQty(entry.menuItem.id, -entry.quantity)
                              }
                              className="p-1 text-[#78716C] hover:text-[#C2410C]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </motion.div>
                      ))
                    )}
                  </AnimatePresence>
                </div>

                {/* Totals */}
                <div className="space-y-1.5 border-t border-[#E5E2DC] pt-3 text-sm">
                  <div className="flex justify-between text-xs text-[#57534E]">
                    <span>Subtotal (Food Total)</span>
                    <span className="font-semibold text-[#1C1917]">
                      {formatBDT(foodTotal)}
                    </span>
                  </div>
                  {advanceCredited > 0 && (
                    <div className="flex justify-between text-xs font-medium text-[#14532D]">
                      <span>Advance Credited</span>
                      <span>-{formatBDT(advanceCredited)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base font-bold text-[#1C1917]">
                    <span>Total Payable</span>
                    <span>{formatBDT(netPayable)}</span>
                  </div>
                </div>

                {/* Split Payment Selector */}
                <div className="space-y-2.5 border-t border-[#E5E2DC] pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#1C1917]">
                      Split Payments
                    </span>
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => quickFillPayment("CASH")}
                        className="rounded border border-[#E5E2DC] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#14532D] hover:bg-[#14532D]/10"
                      >
                        Full Cash
                      </button>
                      <button
                        type="button"
                        onClick={() => quickFillPayment("BKASH")}
                        className="rounded border border-[#E5E2DC] bg-[#FAF9F6] px-2 py-0.5 text-[10px] font-semibold text-[#C2410C] hover:bg-[#C2410C]/10"
                      >
                        Full bKash
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_LABELS.map((p) => (
                      <div
                        key={p.key}
                        className="flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-2.5 py-1.5"
                      >
                        <span className="w-12 text-[11px] font-semibold text-[#57534E]">
                          {p.label}:
                        </span>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={paymentInputs[p.key]}
                          onChange={(e) =>
                            setPaymentInputs((prev) => ({
                              ...prev,
                              [p.key]: e.target.value,
                            }))
                          }
                          placeholder="৳0"
                          className="w-full bg-transparent text-right text-xs font-semibold text-[#1C1917] outline-none"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-[#78716C]">
                      Entered: {formatBDT(paymentTotal)}
                    </span>
                    <span
                      className={`font-semibold ${
                        isPaymentBalanced
                          ? "text-[#14532D]"
                          : "text-[#C2410C]"
                      }`}
                    >
                      {isPaymentBalanced
                        ? "Reconciled"
                        : `Remaining: ${formatBDT(remainingBalance)}`}
                    </span>
                  </div>
                </div>

                {/* Live Receipt Preview */}
                {cart.length > 0 && (
                  <div className="rounded-lg border border-dashed border-[#E5E2DC] bg-[#FAF9F6] p-3 text-xs">
                    <p className="text-center font-bold text-[#1C1917]">
                      Restoflow — {tenant?.name}
                    </p>
                    <p className="text-center text-[10px] text-[#78716C]">
                      {currentBranchName}
                    </p>
                    <div className="mt-2 space-y-1 border-t border-[#E5E2DC] pt-2">
                      {cart.map((c) => (
                        <div
                          key={c.menuItem.id}
                          className="flex justify-between text-[11px] text-[#57534E]"
                        >
                          <span>
                            {c.menuItem.name} ×{c.quantity}
                          </span>
                          <span>
                            {formatBDT(c.menuItem.basePrice * c.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {checkoutError && (
                  <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]">
                    {checkoutError}
                  </div>
                )}

                <motion.button
                  whileTap={{ scale: 0.99 }}
                  type="button"
                  disabled={submitting || cart.length === 0}
                  onClick={handleCheckout}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#14532D]/90 disabled:opacity-50"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Printer className="h-4 w-4" />
                  )}
                  Complete Checkout &amp; Print Receipt
                </motion.button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Order History & Void/Refund View */
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#1C1917]">
                Order History &amp; Void/Refund
              </h2>
              <p className="text-xs text-[#78716C]">
                Re-print receipts or mark orders VOIDED / REFUNDED with a
                required reason
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#78716C]" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search receipt # or phone..."
                className="w-full rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] py-2 pl-8 pr-3 text-xs outline-none focus:border-[#14532D]"
              />
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#78716C]">
              <Receipt className="mx-auto mb-2 h-7 w-7 opacity-60" />
              No orders found for this branch.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E2DC] text-[#78716C]">
                    <th className="py-2.5 pr-4 font-semibold">Receipt #</th>
                    <th className="py-2.5 pr-4 font-semibold">Time</th>
                    <th className="py-2.5 pr-4 font-semibold">Table</th>
                    <th className="py-2.5 pr-4 font-semibold">Items</th>
                    <th className="py-2.5 pr-4 font-semibold">Payable</th>
                    <th className="py-2.5 pr-4 font-semibold">Payment</th>
                    <th className="py-2.5 pr-4 font-semibold">Status</th>
                    <th className="py-2.5 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DC]">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 pr-4 font-bold text-[#1C1917]">
                        {order.receiptNumber}
                      </td>
                      <td className="py-3 pr-4 text-[#78716C]">
                        {formatDhakaDateTime(order.createdAt)}
                      </td>
                      <td className="py-3 pr-4 text-[#1C1917]">
                        {order.table?.code ?? "Walk-In"}
                      </td>
                      <td className="py-3 pr-4 text-[#57534E]">
                        {order.items.reduce((s, i) => s + i.quantity, 0)}
                      </td>
                      <td className="py-3 pr-4 font-bold text-[#1C1917]">
                        {formatBDT(order.netPayable)}
                      </td>
                      <td className="py-3 pr-4 text-[#57534E]">
                        {order.payments.map((p) => p.method).join(" + ")}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            order.status === "PAID"
                              ? "bg-[#14532D]/10 text-[#14532D]"
                              : "bg-[#C2410C]/10 text-[#C2410C]"
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setReceiptModalOrder(order)}
                            className="inline-flex items-center gap-1 rounded border border-[#E5E2DC] bg-white px-2.5 py-1 text-[11px] font-medium text-[#1C1917] hover:bg-[#FAF9F6]"
                          >
                            <Printer className="h-3 w-3" />
                            Receipt
                          </button>
                          {order.status === "PAID" && (
                            <button
                              type="button"
                              onClick={() => {
                                setVoidError(null);
                                setVoidStatus("VOIDED");
                                setVoidReason("");
                                setVoidModalOrder(order);
                              }}
                              className="inline-flex items-center gap-1 rounded border border-[#C2410C]/30 bg-[#C2410C]/5 px-2.5 py-1 text-[11px] font-medium text-[#C2410C] hover:bg-[#C2410C]/15"
                            >
                              <Ban className="h-3 w-3" />
                              Void/Refund
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Printable Receipt Modal */}
      <AnimatePresence>
        {receiptModalOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="w-full max-w-sm rounded-xl border border-[#E5E2DC] bg-white p-6"
            >
              <div className="printable-receipt space-y-3 text-xs text-[#1C1917]">
                <div className="text-center space-y-1 border-b border-dashed border-[#E5E2DC] pb-3">
                  {tenant?.logo && (
                    <img
                      src={tenant.logo}
                      alt={tenant.name}
                      className="mx-auto h-12 w-12 rounded-lg object-contain"
                    />
                  )}
                  <h3 className="text-base font-bold">{tenant?.name}</h3>
                  <p className="text-[11px] text-[#78716C]">
                    HQ: {tenant?.hqAddress}
                  </p>
                  <p className="text-[11px] font-semibold">
                    Branch: {receiptModalOrder.branch?.name ?? currentBranchName}
                  </p>
                </div>

                <div className="flex justify-between text-[11px] text-[#57534E]">
                  <span>Receipt: {receiptModalOrder.receiptNumber}</span>
                  <span>
                    {formatDhakaDateTime(receiptModalOrder.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-[#57534E]">
                  <span>
                    Table: {receiptModalOrder.table?.code ?? "Walk-In"}
                  </span>
                  <span>Cashier: {receiptModalOrder.handledByName}</span>
                </div>
                {receiptModalOrder.customerPhone && (
                  <p className="text-[11px] text-[#57534E]">
                    Phone: {receiptModalOrder.customerPhone}
                  </p>
                )}

                <div className="border-y border-dashed border-[#E5E2DC] py-2.5 space-y-1.5">
                  {receiptModalOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>
                        {item.name} ({formatBDT(item.unitPrice)} ×{" "}
                        {item.quantity})
                      </span>
                      <span className="font-semibold">
                        {formatBDT(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between text-[#57534E]">
                    <span>Food Total</span>
                    <span>{formatBDT(receiptModalOrder.foodTotal)}</span>
                  </div>
                  {receiptModalOrder.advanceCredited > 0 && (
                    <div className="flex justify-between font-medium text-[#14532D]">
                      <span>Advance Credited</span>
                      <span>
                        -{formatBDT(receiptModalOrder.advanceCredited)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold">
                    <span>Net Payable</span>
                    <span>{formatBDT(receiptModalOrder.netPayable)}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-[#E5E2DC] pt-2 space-y-1">
                  {receiptModalOrder.payments.map((p, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between text-[11px] text-[#57534E]"
                    >
                      <span className="inline-flex items-center gap-1">
                        <CreditCard className="h-3 w-3" />
                        {p.method}
                      </span>
                      <span>{formatBDT(p.amount)}</span>
                    </div>
                  ))}
                </div>

                {receiptModalOrder.status !== "PAID" && (
                  <div className="rounded bg-[#C2410C]/10 p-2 text-center text-[11px] font-bold text-[#C2410C]">
                    STATUS: {receiptModalOrder.status} —{" "}
                    {receiptModalOrder.voidOrRefundReason}
                  </div>
                )}

                <p className="pt-2 text-center text-[11px] text-[#78716C]">
                  Thank you for dining with {tenant?.name}!
                </p>
              </div>

              <div className="mt-5 flex items-center justify-end gap-2 border-t border-[#E5E2DC] pt-4 no-print">
                <button
                  type="button"
                  onClick={() => setReceiptModalOrder(null)}
                  className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print Receipt
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Void / Refund Modal */}
      <AnimatePresence>
        {voidModalOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              className="w-full max-w-md rounded-xl border border-[#E5E2DC] bg-white p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1C1917]">
                  Void / Refund {voidModalOrder.receiptNumber}
                </h3>
                <button
                  type="button"
                  onClick={() => setVoidModalOrder(null)}
                  className="rounded-lg p-1 text-[#78716C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleVoidOrRefund} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Action Type
                  </label>
                  <select
                    value={voidStatus}
                    onChange={(e) =>
                      setVoidStatus(e.target.value as "VOIDED" | "REFUNDED")
                    }
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#C2410C]"
                  >
                    <option value="VOIDED">VOIDED</option>
                    <option value="REFUNDED">REFUNDED</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Required Reason *
                  </label>
                  <textarea
                    required
                    minLength={3}
                    rows={3}
                    value={voidReason}
                    onChange={(e) => setVoidReason(e.target.value)}
                    placeholder="Customer cancelled / wrong item billed..."
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#C2410C]"
                  />
                </div>

                {voidError && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#C2410C]/40 bg-[#C2410C]/10 px-3 py-2 text-xs font-medium text-[#C2410C]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{voidError}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setVoidModalOrder(null)}
                    className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={voidSubmitting}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#C2410C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C2410C]/90 disabled:opacity-60"
                  >
                    {voidSubmitting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    Confirm {voidStatus}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
