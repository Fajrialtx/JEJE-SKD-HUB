"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  FolderOpen,
  ClipboardCheck,
  Database,
  GraduationCap,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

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
              E-Learning Harian & Simulasi CAT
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
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
            <Database className="h-3.5 w-3.5" />
            Local SQLite Ready
          </span>
        </div>
      </div>
    </header>
  );
}
