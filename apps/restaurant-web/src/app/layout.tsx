import type { Metadata } from "next";
import { EdgeStoreProvider } from "@/lib/edgestore";
import { TenantAuthProvider } from "@/context/TenantAuthContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "Restoflow — Restaurant Dashboard",
  description: "Single-page restaurant management workspace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAF9F6] text-[#1C1917] antialiased">
        <EdgeStoreProvider>
          <TenantAuthProvider>{children}</TenantAuthProvider>
        </EdgeStoreProvider>
      </body>
    </html>
  );
}
