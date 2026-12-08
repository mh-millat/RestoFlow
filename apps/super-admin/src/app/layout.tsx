import type { Metadata } from "next";
import { EdgeStoreProvider } from "@/lib/edgestore";
import "./globals.css";

export const metadata: Metadata = {
  title: "Restoflow — Super Admin",
  description: "Restaurant tenant provisioning & platform administration",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAF9F6] text-[#1C1917] antialiased">
        <EdgeStoreProvider>{children}</EdgeStoreProvider>
      </body>
    </html>
  );
}
