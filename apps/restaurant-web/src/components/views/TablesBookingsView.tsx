"use client";

import React, { useCallback, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Loader2,
  Phone,
  Plus,
  Users,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import { formatBDT, formatDhakaDateTime } from "@/lib/format";
import { useTenantAuth } from "@/context/TenantAuthContext";
import type { BranchRecord } from "@/components/views/BranchesView";

export interface TableRecord {
  id: string;
  branchId: string;
  code: string;
  capacity: number;
  liveStatus: "AVAILABLE" | "BOOKED" | "SEATED";
  activeBooking?: BookingRecord | null;
}

export interface BookingRecord {
  id: string;
  branchId: string;
  tableId: string;
  customerName: string;
  customerPhone: string;
  startAt: string;
  endAt: string;
  feeAmount: number | null;
  feeType: "ADVANCE" | "CHARGE" | null;
  status: "BOOKED" | "SEATED" | "COMPLETED" | "CANCELLED";
  table?: {
    id: string;
    code: string;
    capacity: number;
  };
}

export function TablesBookingsView() {
  const { user } = useTenantAuth();
  const isCounter = user?.role === "COUNTER";

  const [branches, setBranches] = useState<BranchRecord[]>([]);
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    user?.branchId ?? ""
  );
  const [tables, setTables] = useState<TableRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Add Table Modal
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [tableCode, setTableCode] = useState("");
  const [tableCapacity, setTableCapacity] = useState("4");
  const [savingTable, setSavingTable] = useState(false);
  const [tableError, setTableError] = useState<string | null>(null);

  // New Booking Modal
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingTableId, setBookingTableId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [startAtLocal, setStartAtLocal] = useState("");
  const [endAtLocal, setEndAtLocal] = useState("");
  const [feeAmount, setFeeAmount] = useState("");
  const [feeType, setFeeType] = useState<"ADVANCE" | "CHARGE">("ADVANCE");
  const [savingBooking, setSavingBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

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
        setError(
          err instanceof Error ? err.message : "Failed to load branches"
        );
      }
    }
    loadBranches();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCounter, user?.branchId]);

  const loadBranchData = useCallback(async () => {
    if (!selectedBranchId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [tablesRes, bookingsRes] = await Promise.all([
        apiRequest<{ tables: TableRecord[] }>(
          `/api/branches/${selectedBranchId}/tables`
        ),
        apiRequest<{ bookings: BookingRecord[] }>(
          `/api/branches/${selectedBranchId}/bookings`
        ),
      ]);
      setTables(tablesRes.tables);
      setBookings(bookingsRes.bookings);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load tables & bookings"
      );
    } finally {
      setLoading(false);
    }
  }, [selectedBranchId]);

  useEffect(() => {
    loadBranchData();
  }, [loadBranchData]);

  async function handleCreateTable(e: React.FormEvent) {
    e.preventDefault();
    setTableError(null);
    setSavingTable(true);
    try {
      await apiRequest(`/api/branches/${selectedBranchId}/tables`, {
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
    } catch (err) {
      setTableError(
        err instanceof Error ? err.message : "Failed to create table"
      );
    } finally {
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

  async function handleCreateBooking(e: React.FormEvent) {
    e.preventDefault();
    setBookingError(null);
    setSavingBooking(true);

    try {
      const startIso = new Date(startAtLocal).toISOString();
      const endIso = endAtLocal ? new Date(endAtLocal).toISOString() : undefined;
      const numericFee = feeAmount ? Number(feeAmount) : undefined;

      await apiRequest(`/api/branches/${selectedBranchId}/bookings`, {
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
    } catch (err) {
      setBookingError(
        err instanceof Error ? err.message : "Failed to create booking"
      );
    } finally {
      setSavingBooking(false);
    }
  }

  async function handleStatusTransition(
    bookingId: string,
    status: "SEATED" | "COMPLETED" | "CANCELLED"
  ) {
    setError(null);
    try {
      await apiRequest(`/api/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await loadBranchData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update booking status"
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[#1C1917]">
            Tables &amp; Bookings
          </h1>
          <p className="text-xs text-[#78716C]">
            Manage dining tables, live seating status, and overlap-checked phone
            bookings
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isCounter && branches.length > 0 && (
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs font-medium text-[#1C1917] outline-none focus:border-[#14532D]"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            disabled={!selectedBranchId}
            onClick={() => {
              setTableError(null);
              setTableModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3.5 py-2 text-xs font-semibold text-[#1C1917] transition hover:bg-[#FAF9F6] disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Table
          </button>

          <motion.button
            whileTap={{ scale: 0.98 }}
            type="button"
            disabled={!selectedBranchId || tables.length === 0}
            onClick={openNewBookingModal}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#14532D]/90 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            New Booking
          </motion.button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-4 py-3 text-xs font-medium text-[#C2410C]">
          {error}
        </div>
      )}

      {/* Table Status Pills matching image_45bac5.jpg */}
      <div className="rounded-xl border border-[#E5E2DC] bg-white p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#1C1917]">
            Dining Tables ({tables.length})
          </h2>
          <span className="text-[11px] text-[#78716C]">
            Live branch table status
          </span>
        </div>

        {loading ? (
          <div className="h-12 animate-pulse rounded-lg bg-[#FAF9F6]" />
        ) : tables.length === 0 ? (
          <p className="py-4 text-center text-xs text-[#78716C]">
            No dining tables configured for this branch yet. Click “Add Table”
            to set up T-01, T-02, etc.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {tables.map((t) => {
              const badgeStyle =
                t.liveStatus === "SEATED"
                  ? "border-[#14532D] bg-[#14532D]/10 text-[#14532D]"
                  : t.liveStatus === "BOOKED"
                    ? "border-[#C2410C]/40 bg-[#C2410C]/10 text-[#C2410C]"
                    : "border-[#E5E2DC] bg-[#FAF9F6] text-[#57534E]";

              return (
                <div
                  key={t.id}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold ${badgeStyle}`}
                >
                  <span>
                    {t.code} [
                    {t.liveStatus === "SEATED"
                      ? "Seated"
                      : t.liveStatus === "BOOKED"
                        ? "Booked"
                        : "Available"}
                    ]
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-[11px] opacity-75">
                    <Users className="h-3 w-3" />
                    {t.capacity}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Phone Bookings List */}
      <div className="rounded-xl border border-[#E5E2DC] bg-white p-5">
        <h2 className="mb-4 text-sm font-bold text-[#1C1917]">
          Phone Bookings &amp; Seating
        </h2>

        {loading ? (
          <div className="space-y-2">
            {[1, 2].map((n) => (
              <div
                key={n}
                className="h-16 animate-pulse rounded-lg bg-[#FAF9F6]"
              />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="py-10 text-center text-xs text-[#78716C]">
            <CalendarClock className="mx-auto mb-2 h-7 w-7 opacity-60" />
            No bookings recorded for this branch yet.
          </div>
        ) : (
          <div className="space-y-2.5">
            {bookings.map((b, idx) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, delay: idx * 0.03 }}
                className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-3.5"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-[#14532D] px-2 py-0.5 text-xs font-bold text-white">
                      {b.table?.code ?? "Table"}
                    </span>
                    <span className="text-sm font-bold text-[#1C1917]">
                      {b.customerName}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#78716C]">
                      <Phone className="h-3 w-3" />
                      {b.customerPhone}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        b.status === "SEATED"
                          ? "bg-[#14532D]/15 text-[#14532D]"
                          : b.status === "BOOKED"
                            ? "bg-[#C2410C]/15 text-[#C2410C]"
                            : b.status === "COMPLETED"
                              ? "bg-[#E5E2DC] text-[#1C1917]"
                              : "bg-[#E5E2DC]/60 text-[#78716C]"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#78716C]">
                    <span>
                      {formatDhakaDateTime(b.startAt)} →{" "}
                      {formatDhakaDateTime(b.endAt)}
                    </span>
                    {b.feeAmount && b.feeAmount > 0 && (
                      <span
                        className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                          b.feeType === "ADVANCE"
                            ? "bg-[#14532D]/10 text-[#14532D]"
                            : "bg-[#C2410C]/10 text-[#C2410C]"
                        }`}
                      >
                        {b.feeType}: {formatBDT(b.feeAmount)}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {b.status === "BOOKED" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleStatusTransition(b.id, "SEATED")}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D]/90"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Seat Guest
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusTransition(b.id, "CANCELLED")
                        }
                        className="rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#C2410C] hover:bg-[#C2410C]/5"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                  {b.status === "SEATED" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusTransition(b.id, "COMPLETED")
                        }
                        className="rounded-lg bg-[#14532D] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#14532D]/90"
                      >
                        Complete
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusTransition(b.id, "CANCELLED")
                        }
                        className="rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#C2410C] hover:bg-[#C2410C]/5"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Add Table Modal */}
      <AnimatePresence>
        {tableModalOpen && (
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
                  Add Dining Table
                </h3>
                <button
                  type="button"
                  onClick={() => setTableModalOpen(false)}
                  className="rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateTable} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Table Code *
                  </label>
                  <input
                    type="text"
                    required
                    value={tableCode}
                    onChange={(e) => setTableCode(e.target.value)}
                    placeholder="T-01"
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Seating Capacity *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={tableCapacity}
                    onChange={(e) => setTableCapacity(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  />
                </div>

                {tableError && (
                  <div className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]">
                    {tableError}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setTableModalOpen(false)}
                    className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingTable}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {savingTable && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Create Table
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New Booking Modal */}
      <AnimatePresence>
        {bookingModalOpen && (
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
                  New Phone Booking
                </h3>
                <button
                  type="button"
                  onClick={() => setBookingModalOpen(false)}
                  className="rounded-lg p-1 text-[#78716C] hover:bg-[#FAF9F6]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleCreateBooking} className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                    Select Table *
                  </label>
                  <select
                    required
                    value={bookingTableId}
                    onChange={(e) => setBookingTableId(e.target.value)}
                    className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                  >
                    {tables.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.code} ({t.capacity} seats)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Tariq Hasan"
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      Customer Phone *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="+880 17..."
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-sm outline-none focus:border-[#14532D]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      Start Time *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={startAtLocal}
                      onChange={(e) => setStartAtLocal(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      End Time (Optional)
                    </label>
                    <input
                      type="datetime-local"
                      value={endAtLocal}
                      onChange={(e) => setEndAtLocal(e.target.value)}
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-2 text-xs outline-none focus:border-[#14532D]"
                    />
                    <p className="mt-0.5 text-[10px] text-[#78716C]">
                      Default: 90 mins if blank
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-lg border border-[#E5E2DC] bg-[#FAF9F6] p-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      Fee Amount (৳ Optional)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={feeAmount}
                      onChange={(e) => setFeeAmount(e.target.value)}
                      placeholder="500"
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#14532D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#1C1917]">
                      Fee Type
                    </label>
                    <select
                      value={feeType}
                      onChange={(e) =>
                        setFeeType(e.target.value as "ADVANCE" | "CHARGE")
                      }
                      className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-sm outline-none focus:border-[#14532D]"
                    >
                      <option value="ADVANCE">ADVANCE (Credited)</option>
                      <option value="CHARGE">CHARGE (Standalone)</option>
                    </select>
                  </div>
                </div>

                {bookingError && (
                  <div className="flex items-start gap-2 rounded-lg border border-[#C2410C]/40 bg-[#C2410C]/10 px-3 py-2.5 text-xs font-medium text-[#C2410C]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setBookingModalOpen(false)}
                    className="rounded-lg border border-[#E5E2DC] bg-white px-4 py-2 text-xs font-medium text-[#78716C]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingBooking}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    {savingBooking && (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    )}
                    Confirm Booking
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
