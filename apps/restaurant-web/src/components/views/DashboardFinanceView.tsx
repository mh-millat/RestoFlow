"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock,
  CreditCard,
  Loader2,
  Printer,
  Settings2,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDhakaDateTime } from "@/lib/format";
import { useTenantAuth } from "@/context/TenantAuthContext";
import type { BranchRecord } from "@/components/views/BranchesView";
import type { OrderRecord } from "@/components/views/CounterPosView";

interface FinanceSummaryResponse {
  window: {
    period: "day" | "week" | "month";
    date: string;
    cutoffHour: number;
    startAt: string;
    endAt: string;
  };
  summary: {
    grossPaidSales: number;
    grossFoodSales: number;
    netCollectedSales: number;
    paidOrderCount: number;
    averageOrderValue: number;
    paymentMethodTotals: {
      CASH: number;
      BKASH: number;
      NAGAD: number;
      CARD: number;
    };
    voided: { count: number; total: number };
    refunded: { count: number; total: number };
    bookingFees: {
      totalCollected: number;
      advanceTotal: number;
      advanceCount: number;
      chargeTotal: number;
      chargeCount: number;
    };
  };
  recentOrders: OrderRecord[];
}

function getTodayDhakaDate(): string {
  const now = new Date();
  const dhaka = new Date(now.getTime() + 6 * 60 * 60 * 1000);
  return dhaka.toISOString().slice(0, 10);
}

function formatHourLabel(hour: number): string {
  const suffix = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${h12}:00 ${suffix}`;
}

export function DashboardFinanceView({
  mode,
}: {
  mode: "dashboard" | "reports";
}) {
  const { tenant } = useTenantAuth();

  const [branches, setBranches] = useState<BranchRecord[]>([]);
  const [branchId, setBranchId] = useState<string>("all");
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");
  const [date, setDate] = useState<string>(getTodayDhakaDate);

  const [data, setData] = useState<FinanceSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Cutoff Hour Modal
  const [cutoffModalOpen, setCutoffModalOpen] = useState(false);
  const [cutoffInput, setCutoffInput] = useState<number>(
    tenant?.cutoffHour ?? 4
  );
  const [savingCutoff, setSavingCutoff] = useState(false);

  // Receipt Preview Modal
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    apiRequest<{ branches: BranchRecord[] }>(
      "/api/branches?includeArchived=true"
    )
      .then((res) => setBranches(res.branches))
      .catch(console.error);
  }, []);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        branchId,
        period,
        date,
      });
      const res = await apiRequest<FinanceSummaryResponse>(
        `/api/finance/summary?${params.toString()}`
      );
      setData(res);
      setCutoffInput(res.window.cutoffHour);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load financial summary"
      );
    } finally {
      setLoading(false);
    }
  }, [branchId, period, date]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  async function handleSaveCutoff(e: React.FormEvent) {
    e.preventDefault();
    setSavingCutoff(true);
    try {
      await apiRequest("/api/tenant/settings", {
        method: "PATCH",
        body: JSON.stringify({ cutoffHour: Number(cutoffInput) }),
      });
      setCutoffModalOpen(false);
      await loadSummary();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update cutoff hour"
      );
    } finally {
      setSavingCutoff(false);
    }
  }

  const paymentBars = useMemo(() => {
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

  const activeBranchLabel =
    branchId === "all"
      ? `${tenant?.name ?? "All"} (All Branches)`
      : branches.find((b) => b.id === branchId)?.name ?? "Branch";

  return (
    <div className="space-y-6">
      {/* Header & Top Filter Bar matching Top-Right screen of image_45bac5.jpg */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1917]">
            {mode === "dashboard"
              ? `Dashboard Overview — ${activeBranchLabel}`
              : `Financial Reports — ${activeBranchLabel}`}
          </h1>
          <p className="text-xs text-[#78716C]">
            {data?.window
              ? `Window: ${formatDhakaDateTime(data.window.startAt)} → ${formatDhakaDateTime(data.window.endAt)}`
              : "Asia/Dhaka business-day financial aggregation"}
          </p>
        </div>

        {mode === "reports" && (
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#14532D]/90 no-print"
          >
            <Printer className="h-3.5 w-3.5" />
            Print Statement
          </button>
        )}
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E5E2DC] bg-white p-3.5 no-print">
        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-semibold text-[#1C1917] outline-none focus:border-[#14532D]"
          >
            <option value="all">All Branches (Incl. Archived)</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
                {b.isArchived ? " (Archived)" : ""}
              </option>
            ))}
          </select>

          <div className="inline-flex rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-0.5">
            {(["day", "week", "month"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${
                  period === p
                    ? "bg-[#14532D] text-white"
                    : "text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#1C1917] outline-none focus:border-[#14532D]"
          />

          <button
            type="button"
            onClick={() => setCutoffModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] px-3 py-1.5 text-xs font-medium text-[#14532D] hover:border-[#14532D]"
          >
            <Clock className="h-3.5 w-3.5" />
            Asia/Dhaka (Cutoff:{" "}
            {formatHourLabel(data?.window.cutoffHour ?? tenant?.cutoffHour ?? 4)}
            )
            <Settings2 className="h-3 w-3 opacity-70" />
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-4 py-3 text-xs font-medium text-[#C2410C]">
          {error}
        </div>
      )}

      {/* 4 KPI Cards matching image_45bac5.jpg */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: "Gross Sales",
            value: formatBDT(data?.summary.grossPaidSales ?? 0),
            pill: `Collected: ${formatBDT(data?.summary.netCollectedSales ?? 0)}`,
            pillClass: "bg-[#14532D]/10 text-[#14532D]",
          },
          {
            title: "Orders",
            value: String(data?.summary.paidOrderCount ?? 0),
            pill: `Voided: ${data?.summary.voided.count ?? 0} · Refunded: ${data?.summary.refunded.count ?? 0}`,
            pillClass:
              (data?.summary.voided.count ?? 0) +
                (data?.summary.refunded.count ?? 0) >
              0
                ? "bg-[#C2410C]/10 text-[#C2410C]"
                : "bg-[#14532D]/10 text-[#14532D]",
          },
          {
            title: "Avg Order Value",
            value: formatBDT(data?.summary.averageOrderValue ?? 0),
            pill: "Paid orders avg",
            pillClass: "bg-[#14532D]/10 text-[#14532D]",
          },
          {
            title: "Booking Fees",
            value: formatBDT(data?.summary.bookingFees.totalCollected ?? 0),
            pill: `Adv: ${formatBDT(data?.summary.bookingFees.advanceTotal ?? 0)} · Chg: ${formatBDT(data?.summary.bookingFees.chargeTotal ?? 0)}`,
            pillClass: "bg-[#C2410C]/10 text-[#C2410C]",
          },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            className="rounded-xl border border-[#E5E2DC] bg-white p-5"
          >
            <p className="text-xs font-medium text-[#78716C]">{kpi.title}</p>
            {loading ? (
              <div className="mt-2 h-8 w-28 animate-pulse rounded bg-[#FAF9F6]" />
            ) : (
              <p className="mt-1.5 text-2xl font-bold tracking-tight text-[#1C1917]">
                {kpi.value}
              </p>
            )}
            <span
              className={`mt-2.5 inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${kpi.pillClass}`}
            >
              {kpi.pill}
            </span>
          </motion.div>
        ))}
      </div>

      {/* Middle Row: Payment Method Revenue Bar Chart + Recent Orders Table */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Payment Method Revenue Flat Bar Chart */}
        <div className="lg:col-span-5 rounded-xl border border-[#E5E2DC] bg-white p-5">
          <h2 className="text-sm font-bold text-[#1C1917]">
            Payment Method Revenue
          </h2>
          <p className="text-[11px] text-[#78716C]">
            Split-payment reconciled totals for paid orders
          </p>

          <div className="mt-6 flex h-56 items-end justify-around gap-4 border-b border-[#E5E2DC] px-2 pb-2">
            {paymentBars.map((bar) => (
              <div
                key={bar.key}
                className="flex flex-1 flex-col items-center justify-end h-full"
              >
                <span className="mb-1.5 text-[11px] font-bold text-[#1C1917]">
                  {formatBDT(bar.value)}
                </span>
                <div className="flex w-full max-w-[52px] flex-1 items-end">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(4, bar.pct)}%` }}
                    transition={{ duration: 0.45, ease: "easeOut" }}
                    style={{ backgroundColor: bar.color }}
                    className="w-full rounded-t-md"
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-2 flex justify-around gap-4 px-2">
            {paymentBars.map((bar) => (
              <span
                key={bar.key}
                className="flex-1 text-center text-xs font-medium text-[#57534E]"
              >
                {bar.label}
              </span>
            ))}
          </div>
        </div>

        {/* Right: Recent Orders Table */}
        <div className="lg:col-span-7 rounded-xl border border-[#E5E2DC] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#1C1917]">Recent Orders</h2>
            <span className="text-[11px] text-[#78716C]">
              Click a row to view receipt
            </span>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="h-10 animate-pulse rounded bg-[#FAF9F6]"
                />
              ))}
            </div>
          ) : !data || data.recentOrders.length === 0 ? (
            <p className="py-12 text-center text-xs text-[#78716C]">
              No orders recorded in this business window.
            </p>
          ) : (
            <div className="overflow-x-auto max-h-72 overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#E5E2DC] text-[#78716C]">
                    <th className="py-2 pr-3 font-semibold">Receipt #</th>
                    <th className="py-2 pr-3 font-semibold">Branch</th>
                    <th className="py-2 pr-3 font-semibold">Items</th>
                    <th className="py-2 pr-3 font-semibold">Total</th>
                    <th className="py-2 pr-3 font-semibold">Payment</th>
                    <th className="py-2 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5E2DC]">
                  {data.recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      onClick={() => setSelectedOrder(order)}
                      className="cursor-pointer transition hover:bg-[#FAF9F6]"
                    >
                      <td className="py-2.5 pr-3 font-bold text-[#1C1917]">
                        {order.receiptNumber}
                      </td>
                      <td className="py-2.5 pr-3 text-[#57534E]">
                        {order.branch?.name ?? "Branch"}
                      </td>
                      <td className="py-2.5 pr-3 text-[#57534E]">
                        {order.items.reduce((s, i) => s + i.quantity, 0)}
                      </td>
                      <td className="py-2.5 pr-3 font-semibold text-[#1C1917]">
                        {formatBDT(order.foodTotal)}
                      </td>
                      <td className="py-2.5 pr-3 text-[#57534E]">
                        {order.payments.map((p) => p.method).join(" + ")}
                      </td>
                      <td className="py-2.5">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            order.status === "PAID"
                              ? "bg-[#14532D]/10 text-[#14532D]"
                              : "bg-[#C2410C]/10 text-[#C2410C]"
                          }`}
                        >
                          {order.status === "PAID" ? "COMPLETED" : order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Expanded Financial Statement Breakdown (Financial Reports mode) */}
      {mode === "reports" && data && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-[#E5E2DC] bg-white p-6 space-y-5"
        >
          <h2 className="text-base font-bold text-[#1C1917]">
            Detailed Financial Statement
          </h2>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2.5 text-xs">
              <h3 className="font-bold text-[#14532D] uppercase tracking-wide">
                Revenue &amp; Deductions
              </h3>
              <div className="flex justify-between border-b border-[#E5E2DC] py-1.5">
                <span className="text-[#57534E]">
                  Gross Paid Food Sales ({data.summary.paidOrderCount} orders)
                </span>
                <span className="font-bold text-[#1C1917]">
                  {formatBDT(data.summary.grossFoodSales)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#E5E2DC] py-1.5">
                <span className="text-[#57534E]">
                  Net Collected at Counter (after Advance credits)
                </span>
                <span className="font-bold text-[#14532D]">
                  {formatBDT(data.summary.netCollectedSales)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#E5E2DC] py-1.5">
                <span className="text-[#C2410C]">
                  Voided Orders Excluded ({data.summary.voided.count})
                </span>
                <span className="font-bold text-[#C2410C]">
                  {formatBDT(data.summary.voided.total)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#E5E2DC] py-1.5">
                <span className="text-[#C2410C]">
                  Refunded Orders Excluded ({data.summary.refunded.count})
                </span>
                <span className="font-bold text-[#C2410C]">
                  {formatBDT(data.summary.refunded.total)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs">
              <h3 className="font-bold text-[#14532D] uppercase tracking-wide">
                Booking Fees (ADVANCE vs CHARGE)
              </h3>
              <div className="flex justify-between border-b border-[#E5E2DC] py-1.5">
                <span className="text-[#57534E]">
                  Advance Booking Credits ({data.summary.bookingFees.advanceCount})
                </span>
                <span className="font-bold text-[#14532D]">
                  {formatBDT(data.summary.bookingFees.advanceTotal)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#E5E2DC] py-1.5">
                <span className="text-[#57534E]">
                  Standalone Booking Charges (
                  {data.summary.bookingFees.chargeCount})
                </span>
                <span className="font-bold text-[#C2410C]">
                  {formatBDT(data.summary.bookingFees.chargeTotal)}
                </span>
              </div>
              <div className="flex justify-between border-b border-[#E5E2DC] py-1.5">
                <span className="font-semibold text-[#1C1917]">
                  Total Booking Fees Collected
                </span>
                <span className="font-bold text-[#1C1917]">
                  {formatBDT(data.summary.bookingFees.totalCollected)}
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Cutoff Hour Settings Modal */}
      <AnimatePresence>
        {cutoffModalOpen && (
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
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-bold text-[#1C1917]">
                  Business-Day Cutoff Hour
                </h3>
                <button
                  type="button"
                  onClick={() => setCutoffModalOpen(false)}
                  className="rounded-lg p-1 text-[#78716C]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveCutoff} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Cutoff Hour (Asia/Dhaka, 0–23)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    required
                    value={cutoffInput}
                    onChange={(e) => setCutoffInput(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                  <p className="mt-1 text-[11px] text-[#78716C]">
                    Default 4 (4:00 AM): sales at 12:30 AM belong to the previous
                    business day.
                  </p>
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCutoffModalOpen(false)}
                    className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingCutoff}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {savingCutoff && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Save Cutoff
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Printable Receipt Modal for Clicked Order */}
      <AnimatePresence>
        {selectedOrder && (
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
                  <h3 className="text-base font-bold">{tenant?.name}</h3>
                  <p className="text-[11px] text-[#78716C]">
                    Branch: {selectedOrder.branch?.name ?? "Branch"}
                  </p>
                </div>
                <div className="flex justify-between text-[11px] text-[#57534E]">
                  <span>Receipt: {selectedOrder.receiptNumber}</span>
                  <span>{formatDhakaDateTime(selectedOrder.createdAt)}</span>
                </div>
                <div className="border-y border-dashed border-[#E5E2DC] py-2 space-y-1">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between">
                      <span>
                        {item.name} ×{item.quantity}
                      </span>
                      <span className="font-semibold">
                        {formatBDT(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between">
                    <span>Food Total</span>
                    <span>{formatBDT(selectedOrder.foodTotal)}</span>
                  </div>
                  {selectedOrder.advanceCredited > 0 && (
                    <div className="flex justify-between text-[#14532D]">
                      <span>Advance Credited</span>
                      <span>-{formatBDT(selectedOrder.advanceCredited)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold">
                    <span>Net Payable</span>
                    <span>{formatBDT(selectedOrder.netPayable)}</span>
                  </div>
                </div>
                <div className="border-t border-dashed border-[#E5E2DC] pt-2 space-y-1">
                  {selectedOrder.payments.map((p, idx) => (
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
              </div>

              <div className="mt-5 flex justify-end gap-2 border-t border-[#E5E2DC] pt-4 no-print">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Printer className="h-3.5 w-3.5" />
                  Print
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
