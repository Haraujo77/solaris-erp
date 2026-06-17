import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ShellGate } from "@/components/layout/shell-gate";
import { getSessionUser } from "@/lib/auth";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Solaris ERP — Gestão Financeira Solar",
  description:
    "ERP financeiro para empresas brasileiras de instalação de painéis solares",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getSessionUser();

  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ShellGate user={user}>{children}</ShellGate>
      </body>
    </html>
  );
}
