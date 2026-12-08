"use client";

import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import { useTenantAuth } from "@/context/TenantAuthContext";
import { LoginView } from "@/components/LoginView";
import { RestaurantShell } from "@/components/RestaurantShell";

export default function RestaurantHomePage() {
  const { tenant, user, booting, bootError } = useTenantAuth();

  if (booting) {
    return (
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        <div className="flex flex-col items-center justify-center bg-[#F4F2ED] p-12">
          <div className="h-28 w-28 animate-pulse rounded-2xl bg-[#E5E2DC]" />
          <div className="mt-5 h-7 w-48 animate-pulse rounded bg-[#E5E2DC]" />
          <div className="mt-3 h-4 w-64 animate-pulse rounded bg-[#E5E2DC]" />
          <div className="mt-5 h-6 w-52 animate-pulse rounded-full bg-[#E5E2DC]" />
        </div>
        <div className="flex items-center justify-center bg-[#FAF9F6] p-8">
          <div className="h-80 w-full max-w-md animate-pulse rounded-2xl border border-[#E5E2DC] bg-white" />
        </div>
      </div>
    );
  }

  if (bootError || !tenant) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-6">
        <div className="max-w-md rounded-xl border border-[#E5E2DC] bg-white p-8 text-center">
          <AlertTriangle className="mx-auto mb-3 h-9 w-9 text-[#C2410C]" />
          <h1 className="text-lg font-bold text-[#1C1917]">
            Tenant Boot Failed
          </h1>
          <p className="mt-2 text-sm text-[#78716C]">
            {bootError ?? "Unable to resolve restaurant tenant."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {user ? (
        <motion.div
          key="authenticated-shell"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <RestaurantShell />
        </motion.div>
      ) : (
        <motion.div
          key="login-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <LoginView />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
