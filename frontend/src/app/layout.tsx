import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { BankTransactionsProvider } from "@/components/banking/bankTransactions";
import { AuthProvider } from "@/components/auth/AuthContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Financcfy",
  description: "Banking · Bank transactions",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="h-full overflow-hidden bg-white font-sans text-slate-900">
        {/* Mounted at the root (not inside AppShell) because /banking/import uses
           a separate MinimalShell layout -- both need to share the same live
           bank-transactions list, so a page reached only under one shell can't
           be the provider's home. */}
        <AuthProvider>
          <BankTransactionsProvider>{children}</BankTransactionsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
