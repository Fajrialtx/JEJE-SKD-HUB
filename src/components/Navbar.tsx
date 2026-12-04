"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  FolderOpen,
  ClipboardCheck,
  Database,
  GraduationCap,
  Settings,
  Sun,
  Moon,
  Sparkles,
  X,
  Check,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

export function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [showSettings, setShowSettings] = useState(false);

  const navItems = [
    {
      href: "/",
      label: "Kanban Harian",
      icon: LayoutGrid,
      active:
        pathname === "/" ||
        pathname.startsWith("/hari") ||
        pathname.startsWith("/latihan"),
    },
    {
      href: "/bank-soal",
      label: "Bank Soal & Materi",
      icon: FolderOpen,
      active: pathname.startsWith("/bank-soal"),
    },
    {
      href: "/ujian",
      label: "Ujian Mingguan & History",
      icon: ClipboardCheck,
      active: pathname.startsWith("/ujian"),
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold leading-tight text-slate-900">
                CPNS SKD Hub
              </div>
              <div className="text-[11px] text-slate-500">
                E-Learning Harian &amp; Simulasi CAT
              </div>
            </div>
          </Link>

          <nav className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
                    item.active
                      ? "bg-white text-indigo-700 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:inline-flex">
              <Database className="h-3.5 w-3.5" />
              Local SQLite Ready
            </span>

            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-indigo-300 hover:bg-slate-50"
              title="Pengaturan Tampilan"
            >
              <Settings className="h-4 w-4 text-slate-500" />
              <span>Pengaturan</span>
            </button>
          </div>
        </div>
      </header>

      {/* Settings Modal */}
      {showSettings && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          onClick={() => setShowSettings(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">Pengaturan</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4">
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Tema Tampilan
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                Pilih mode tampilan yang paling nyaman untuk mata saat belajar dan simulasi CAT.
              </p>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition ${
                    theme === "light"
                      ? "border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-600">
                      <Sun className="h-4 w-4" />
                    </div>
                    {theme === "light" && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">Mode Terang</div>
                    <div className="text-[11px] text-slate-500">Bersih &amp; cerah</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition ${
                    theme === "dark"
                      ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 text-indigo-300">
                      <Moon className="h-4 w-4" />
                    </div>
                    {theme === "dark" && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">Mode Gelap</div>
                    <div className="text-[11px] text-slate-500">Nyaman di malam hari</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme("pastel")}
                  className={`flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition ${
                    theme === "pastel"
                      ? "border-pink-500 bg-pink-50/80 ring-1 ring-pink-500"
                      : "border-slate-200 bg-white hover:border-pink-300"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-pink-400 via-fuchsia-400 to-purple-400 text-white">
                      <Sparkles className="h-4 w-4" />
                    </div>
                    {theme === "pastel" && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-white">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">Pastel Blossom</div>
                    <div className="text-[11px] text-slate-500">Colorful &amp; feminin</div>
                  </div>
                </button>
              </div>
            </div>

            <div className="mt-5 flex justify-end border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
