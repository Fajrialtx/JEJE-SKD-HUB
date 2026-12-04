import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "CPNS SKD Hub — E-Learning Harian & Simulasi CAT",
  description:
    "Aplikasi belajar CPNS SKD (TWK, TIU, TKP) berbasis Kanban harian, Bank Soal PDF/Gambar, dan Simulasi Ujian Mingguan CAT 110 Soal dengan Gemini API.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <Navbar />
        <main className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
