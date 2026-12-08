"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useTenantAuth } from "@/context/TenantAuthContext";

export function LoginView() {
  const { tenant, login } = useTenantAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!tenant) return null;

  const domainBadge =
    process.env.NEXT_PUBLIC_APP_DOMAIN?.trim() || tenant.subdomain;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to sign in");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left Column: Restaurant Branding on Soft Sand-Cream */}
      <motion.div
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="flex flex-col items-center justify-center border-b border-[#E5E2DC] bg-[#F4F2ED] px-8 py-12 text-center lg:border-b-0 lg:border-r"
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="mb-5 flex h-28 w-28 items-center justify-center overflow-hidden rounded-2xl border border-[#E5E2DC] bg-white p-2"
        >
          <img
            src={tenant.logo}
            alt={tenant.name}
            className="h-full w-full object-contain"
          />
        </motion.div>

        <h1 className="text-3xl font-bold tracking-tight text-[#1C1917]">
          {tenant.name}
        </h1>

        <p className="mt-2 max-w-sm text-sm text-[#57534E]">
          HQ: {tenant.hqAddress}
        </p>

        {tenant.slogan && (
          <p className="mt-1.5 max-w-sm text-sm italic text-[#57534E]">
            {tenant.slogan}
          </p>
        )}

        <div className="mt-5 inline-flex items-center rounded-full border border-[#14532D]/20 bg-[#14532D]/10 px-4 py-1 text-xs font-medium text-[#14532D]">
          Tenant ID: {domainBadge}
        </div>
      </motion.div>

      {/* Right Column: Floating Login Card on Crisp Canvas */}
      <div className="flex items-center justify-center bg-[#FAF9F6] px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1, ease: "easeOut" }}
          className="w-full max-w-md rounded-2xl border border-[#E5E2DC] bg-white p-8 shadow-sm"
        >
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold tracking-tight text-[#1C1917]">
              Welcome back
            </h2>
            <p className="mt-1 text-sm text-[#78716C]">
              Sign in to manage {tenant.name}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#1C1917]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@kacchibhai.com"
                className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3.5 py-2.5 text-sm text-[#1C1917] outline-none transition focus:border-[#14532D]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#1C1917]">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-[#E5E2DC] bg-white px-3.5 py-2.5 pr-10 text-sm text-[#1C1917] outline-none transition focus:border-[#14532D]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-lg border border-[#C2410C]/30 bg-[#C2410C]/5 px-3 py-2 text-xs font-medium text-[#C2410C]"
              >
                {error}
              </motion.div>
            )}

            <motion.button
              whileTap={{ scale: 0.99 }}
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#14532D] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#14532D]/90 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Sign in to Dashboard
            </motion.button>
          </form>

          <div className="mt-5 flex items-center justify-center gap-1.5 text-xs font-medium text-[#C2410C]">
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Authorized ADMIN &amp; COUNTER only</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
