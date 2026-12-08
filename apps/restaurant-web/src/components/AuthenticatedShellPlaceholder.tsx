"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  GitBranch,
  Users,
  UtensilsCrossed,
  CalendarClock,
  BarChart3,
  LogOut,
  ShoppingBag,
} from "lucide-react";
import { useTenantAuth } from "@/context/TenantAuthContext";

const ADMIN_NAV = [
  { label: "Dashboard", icon: LayoutDashboard, active: true },
  { label: "Branches", icon: GitBranch, active: false },
  { label: "Staff & Profiles", icon: Users, active: false },
  { label: "Menu Items", icon: UtensilsCrossed, active: false },
  { label: "Tables & Bookings", icon: CalendarClock, active: false },
  { label: "Financial Reports", icon: BarChart3, active: false },
];

export function AuthenticatedShellPlaceholder() {
  const { tenant, user, logout } = useTenantAuth();

  if (!tenant || !user) return null;

  if (user.role === "COUNTER") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-[#FAF9F6]"
      >
        <header className="border-b border-[#E5E2DC] bg-white px-6 py-3.5">
          <div className="mx-auto flex max-w-7xl items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={tenant.logo}
                alt={tenant.name}
                className="h-8 w-8 rounded-md border border-[#E5E2DC] object-contain"
              />
              <span className="font-bold text-[#1C1917]">Restoflow</span>
              <span className="text-[#E5E2DC]">|</span>
              <span className="text-sm font-semibold text-[#14532D]">
                Counter POS &amp; Tables — {user.branch?.name ?? "Branch"}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-[#14532D]/10 px-3 py-1 text-xs font-medium text-[#14532D]">
                {user.staffProfile?.name ?? user.email} (COUNTER)
              </span>
              <button
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E2DC] bg-white px-3 py-1.5 text-xs font-medium text-[#78716C] hover:text-[#C2410C]"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-3xl px-6 py-16 text-center">
          <div className="rounded-xl border border-[#E5E2DC] bg-white p-10">
            <ShoppingBag className="mx-auto mb-3 h-10 w-10 text-[#14532D]" />
            <h2 className="text-xl font-bold text-[#1C1917]">
              Counter POS Shell Ready
            </h2>
            <p className="mt-2 text-sm text-[#78716C]">
              Signed in to <strong>{tenant.name}</strong> ({user.branch?.name ?? "Assigned Branch"}).
              Counter POS &amp; Table Bookings views will be connected in upcoming phases.
            </p>
          </div>
        </main>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex min-h-screen bg-[#FAF9F6]"
    >
      {/* Deep Forest Green Sidebar */}
      <aside className="flex w-64 shrink-0 flex-col justify-between bg-[#14532D] p-4 text-white">
        <div>
          <div className="mb-6 flex items-center gap-3 px-2 pt-1">
            <img
              src={tenant.logo}
              alt={tenant.name}
              className="h-9 w-9 rounded-lg bg-white object-contain p-0.5"
            />
            <span className="text-lg font-bold tracking-tight">Restoflow</span>
          </div>

          <nav className="space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                    item.active
                      ? "bg-[#C2410C] text-white"
                      : "text-white/80 hover:bg-white/10"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </div>
              );
            })}
          </nav>
        </div>

        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-medium text-white hover:bg-white/20"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign Out ({user.email})
        </button>
      </aside>

      <main className="flex-1 p-8">
        <div className="rounded-xl border border-[#E5E2DC] bg-white p-10 text-center">
          <h2 className="text-xl font-bold text-[#1C1917]">
            Dashboard Overview — {tenant.name}
          </h2>
          <p className="mt-2 text-sm text-[#78716C]">
            Authenticated as <strong>ADMIN</strong> ({user.email}). Branch, Staff, Menu,
            POS, Bookings, and Financial Reports modules will be wired in Phases 3–5.
          </p>
        </div>
      </main>
    </motion.div>
  );
}
