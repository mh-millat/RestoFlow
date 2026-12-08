"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  CalendarClock,
  GitBranch,
  LayoutDashboard,
  LogOut,
  ShoppingBag,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { useTenantAuth } from "@/context/TenantAuthContext";
import { BranchesView } from "@/components/views/BranchesView";
import { CounterPosView } from "@/components/views/CounterPosView";
import { DashboardFinanceView } from "@/components/views/DashboardFinanceView";
import { MenuItemsView } from "@/components/views/MenuItemsView";
import { StaffProfilesView } from "@/components/views/StaffProfilesView";
import { TablesBookingsView } from "@/components/views/TablesBookingsView";

type AdminTab =
  | "dashboard"
  | "branches"
  | "staff"
  | "menu"
  | "bookings"
  | "finance";

type CounterTab = "pos" | "bookings";

const ADMIN_NAV: {
  id: AdminTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "branches", label: "Branches", icon: GitBranch },
  { id: "staff", label: "Staff & Profiles", icon: Users },
  { id: "menu", label: "Menu Items", icon: UtensilsCrossed },
  { id: "bookings", label: "Tables & Bookings", icon: CalendarClock },
  { id: "finance", label: "Financial Reports", icon: BarChart3 },
];

function ComingSoonView({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-[#E5E2DC] bg-white p-10 text-center">
      <h2 className="text-lg font-bold text-[#1C1917]">{title}</h2>
      <p className="mt-2 text-sm text-[#78716C]">{description}</p>
    </div>
  );
}

export function RestaurantShell() {
  const { tenant, user, logout } = useTenantAuth();
  const [adminTab, setAdminTab] = useState<AdminTab>("dashboard");
  const [counterTab, setCounterTab] = useState<CounterTab>("pos");

  if (!tenant || !user) return null;

  if (user.role === "COUNTER") {
    return (
      <div className="min-h-screen bg-[#FAF9F6]">
        {/* Top-bar layout matching Bottom-Left screen of image_45bac5.jpg */}
        <header className="border-b border-[#E5E2DC] bg-white px-6 py-3">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={tenant.logo}
                alt={tenant.name}
                className="h-8 w-8 rounded-md border border-[#E5E2DC] object-contain"
              />
              <span className="font-bold text-[#1C1917]">Restoflow</span>
              <span className="text-[#E5E2DC]">|</span>
              <span className="text-sm font-semibold text-[#14532D]">
                {counterTab === "pos"
                  ? "Counter POS & Tables"
                  : "Tables & Bookings"}{" "}
                — {user.branch?.name ?? "Branch"}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCounterTab("pos")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  counterTab === "pos"
                    ? "bg-[#14532D] text-white"
                    : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Counter POS
              </button>
              <button
                type="button"
                onClick={() => setCounterTab("bookings")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  counterTab === "bookings"
                    ? "bg-[#14532D] text-white"
                    : "border border-[#E5E2DC] bg-white text-[#78716C] hover:text-[#1C1917]"
                }`}
              >
                <CalendarClock className="h-3.5 w-3.5" />
                Tables &amp; Bookings
              </button>

              <span className="ml-2 hidden rounded-full bg-[#14532D]/10 px-3 py-1 text-xs font-medium text-[#14532D] sm:inline-block">
                {user.staffProfile?.name ?? user.email}
              </span>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#78716C] hover:text-[#C2410C]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={counterTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {counterTab === "pos" ? (
                <CounterPosView />
              ) : (
                <TablesBookingsView />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    );
  }

  // ADMIN Role: Deep Forest Green (#14532D) Left Sidebar Shell
  return (
    <div className="flex min-h-screen bg-[#FAF9F6]">
      <aside className="flex w-64 shrink-0 flex-col justify-between bg-[#14532D] p-4 text-white">
        <div>
          <div className="mb-6 flex items-center gap-3 px-2 pt-1">
            <img
              src={tenant.logo}
              alt={tenant.name}
              className="h-9 w-9 rounded-lg bg-white object-contain p-0.5"
            />
            <div className="min-w-0">
              <span className="block truncate text-base font-bold tracking-tight">
                Restoflow
              </span>
              <span className="block truncate text-[11px] text-white/75">
                {tenant.name}
              </span>
            </div>
          </div>

          <nav className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAdminTab(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition ${
                    isActive
                      ? "bg-[#C2410C] text-white"
                      : "text-white/80 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-2 border-t border-white/15 pt-3">
          <div className="px-2">
            <p className="truncate text-xs font-semibold text-white">
              {user.email}
            </p>
            <p className="text-[11px] text-white/70">ADMIN</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-x-hidden p-6 lg:p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={adminTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {adminTab === "branches" && <BranchesView />}
            {adminTab === "staff" && <StaffProfilesView />}
            {adminTab === "dashboard" && (
              <DashboardFinanceView mode="dashboard" />
            )}
            {adminTab === "menu" && <MenuItemsView />}
            {adminTab === "bookings" && <TablesBookingsView />}
            {adminTab === "finance" && (
              <DashboardFinanceView mode="reports" />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
