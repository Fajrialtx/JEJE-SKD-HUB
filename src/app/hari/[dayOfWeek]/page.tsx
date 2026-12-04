"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Loader2,
  Play,
  Plus,
  Trash2,
  Upload,
  Zap,
  X,
} from "lucide-react";
import { CATEGORY_STYLES, formatDateId } from "@/lib/constants";
import { sanitizeSvg } from "@/components/QuestionVisual";

interface MaterialItem {
  id: string;
  title: string;
  category: string;
  summary: string | null;
  content: string;
  isCompleted: boolean;
}

interface PracticeItem {
  id: string;
  title: string;
  category: string;
  totalQuestions: number;
  status: string;
  score: number | null;
  maxScore: number | null;
  completedAt: string | null;
  createdAt: string;
}

interface DayDetail {
  id: number;
  weekNumber: number;
  dayOfWeek: number;
  dayName: string;
  category: string;
  isExamDay: boolean;
  title: string;
  description: string | null;
  materials: MaterialItem[];
  practiceSessions: PracticeItem[];
}

export default function DayDetailPage({
  params,
}: {
  params: Promise<{ dayOfWeek: string }>;
}) {
  const { dayOfWeek } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const weekNumber = Math.max(1, Number(searchParams.get("week") || "1") || 1);

  const [day, setDay] = useState<DayDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Add Material modal
  const [showAddMaterial, setShowAddMaterial] = useState(false);
  const [matTitle, setMatTitle] = useState("");
  const [matSummary, setMatSummary] = useState("");
  const [matContent, setMatContent] = useState("");
  const [savingMaterial, setSavingMaterial] = useState(false);

  // Import Practice JSON modal
  const [showImportPractice, setShowImportPractice] = useState(false);
  const [practiceJson, setPracticeJson] = useState("");
  const [importingPractice, setImportingPractice] = useState(false);

  async function loadDay() {
    setLoading(true);
    try {
      const res = await fetch(`/api/schedule/${dayOfWeek}?week=${weekNumber}`);
      const data = await res.json();
      if (res.ok && data.schedule) {
        setDay(data.schedule);
        if (data.schedule.materials.length > 0 && !selectedMaterialId) {
          setSelectedMaterialId(data.schedule.materials[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDay();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dayOfWeek, weekNumber]);

  async function toggleMaterialCompleted(m: MaterialItem) {
    await fetch("/api/materials", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: m.id, isCompleted: !m.isCompleted }),
    });
    await loadDay();
  }

  async function deleteMaterial(id: string) {
    if (!confirm("Hapus materi ini?")) return;
    await fetch(`/api/materials?id=${id}`, { method: "DELETE" });
    if (selectedMaterialId === id) setSelectedMaterialId(null);
    await loadDay();
  }

  async function handleCreateMaterial(e: React.FormEvent) {
    e.preventDefault();
    if (!day) return;
    setSavingMaterial(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/materials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayScheduleId: day.id,
          category: ["TWK", "TIU", "TKP"].includes(day.category) ? day.category : "TWK",
          title: matTitle,
          summary: matSummary,
          content: matContent,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal menyimpan materi");
        return;
      }
      setShowAddMaterial(false);
      setMatTitle("");
      setMatSummary("");
      setMatContent("");
      await loadDay();
      if (data.material?.id) setSelectedMaterialId(data.material.id);
    } finally {
      setSavingMaterial(false);
    }
  }

  async function handleImportPractice(e: React.FormEvent) {
    e.preventDefault();
    if (!day) return;
    setImportingPractice(true);
    setErrorMsg(null);
    try {
      const parsed = JSON.parse(practiceJson);
      const questions = Array.isArray(parsed) ? parsed : parsed.questions;
      const res = await fetch("/api/practice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dayScheduleId: day.id,
          category: parsed.category || day.category,
          title: parsed.title,
          questions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal import latihan soal");
        return;
      }
      setShowImportPractice(false);
      setPracticeJson("");
      router.push(`/latihan/${data.session.id}`);
    } catch {
      setErrorMsg("Format JSON tidak valid. Pastikan berisi array soal yang benar.");
    } finally {
      setImportingPractice(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Memuat jadwal hari...
      </div>
    );
  }

  if (!day) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-600">Jadwal hari tidak ditemukan.</p>
        <Link href="/" className="mt-3 inline-block text-sm font-semibold text-indigo-600">
          ← Kembali ke Kanban
        </Link>
      </div>
    );
  }

  const style = CATEGORY_STYLES[day.category] || CATEGORY_STYLES.UMUM;
  const activeMaterial =
    day.materials.find((m) => m.id === selectedMaterialId) || day.materials[0] || null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
        <div>
          <Link
            href={`/?week=${day.weekNumber}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Kanban Minggu {day.weekNumber}
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">
              Minggu {day.weekNumber} • {day.dayName} — {day.title}
            </h1>
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${style.badge}`}
            >
              {day.category}
            </span>
          </div>
          {day.description && (
            <p className="mt-1 text-sm text-slate-600">{day.description}</p>
          )}
        </div>

        <button
          onClick={() => setShowAddMaterial(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Materi
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Main 2-column layout */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Materi Pembelajaran */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-indigo-600" />
                <h2 className="text-base font-bold text-slate-900">
                  Materi Pembelajaran ({day.materials.length})
                </h2>
              </div>
            </div>

            {day.materials.length === 0 ? (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                  <BookOpen className="h-6 w-6" />
                </div>
                <h3 className="mt-3 text-sm font-semibold text-slate-800">
                  Belum ada materi untuk hari {day.dayName}
                </h3>
                <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
                  Taruh referensi di <strong>Bank Soal & Materi</strong> lalu minta asisten AI di
                  workspace menyusun materinya langsung ke hari {day.dayName}, atau klik{" "}
                  <strong>Tambah Materi</strong> untuk menulis catatan manual.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    onClick={() => setShowAddMaterial(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah Materi Manual
                  </button>
                  <Link
                    href="/bank-soal"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Buka Bank Soal
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
                <div className="space-y-2 md:col-span-4">
                  {day.materials.map((m) => (
                    <div
                      key={m.id}
                      onClick={() => setSelectedMaterialId(m.id)}
                      className={`cursor-pointer rounded-xl border p-3 transition ${activeMaterial?.id === m.id
                          ? "border-indigo-500 bg-indigo-50/50"
                          : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleMaterialCompleted(m);
                          }}
                          className="mt-0.5 shrink-0"
                          title="Tandai sudah dipelajari"
                        >
                          {m.isCompleted ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          ) : (
                            <Circle className="h-4 w-4 text-slate-300 hover:text-indigo-500" />
                          )}
                        </button>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-semibold text-slate-800">
                            {m.title}
                          </div>
                          {m.summary && (
                            <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-500">
                              {m.summary}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteMaterial(m.id);
                          }}
                          className="text-slate-300 hover:text-rose-500"
                          title="Hapus materi"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-5 md:col-span-8">
                  {activeMaterial && (
                    <>
                      <div className="border-b border-slate-200 pb-3">
                        <h3 className="text-lg font-bold text-slate-900">
                          {activeMaterial.title}
                        </h3>
                        {activeMaterial.summary && (
                          <p className="mt-1 text-xs text-slate-600">
                            {activeMaterial.summary}
                          </p>
                        )}
                      </div>
                      <div className="markdown-content mt-4 text-sm text-slate-700">
                        <ReactMarkdown
                          remarkPlugins={[remarkGfm]}
                          components={{
                            code({ className, children, ...props }) {
                              const match = /language-(\w+)/.exec(className || "");
                              if (match && match[1] === "svg") {
                                const svgCode = String(children).trim();
                                return (
                                  <div
                                    className="figural-canvas my-3 flex items-center justify-center overflow-x-auto rounded-xl border border-slate-200 bg-white p-4 [&_svg]:max-h-64 [&_svg]:max-w-full [&_svg]:h-auto"
                                    dangerouslySetInnerHTML={{ __html: sanitizeSvg(svgCode) }}
                                  />
                                );
                              }
                              return (
                                <code className={className} {...props}>
                                  {children}
                                </code>
                              );
                            },
                          }}
                        >
                          {activeMaterial.content}
                        </ReactMarkdown>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Latihan Soal Harian */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-indigo-200 bg-gradient-to-b from-indigo-50/70 to-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-indigo-700">
                <Zap className="h-5 w-5" />
                <h2 className="text-base font-bold">Latihan Soal Harian</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowImportPractice(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50"
              >
                <Upload className="h-3 w-3" />
                Import JSON
              </button>
            </div>

            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              Latihan soal (5–10 soal) yang sudah di-generate untuk hari{" "}
              <strong>{day.dayName}</strong> akan muncul di bawah ini. Selesaikan untuk melihat
              kunci jawaban &amp; <strong>cara pengerjaan cepat dan efektif</strong>.
            </p>

            {day.practiceSessions.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-indigo-200 bg-white/80 p-4 text-center">
                <p className="text-xs font-semibold text-slate-700">
                  Belum ada paket latihan soal
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  Minta asisten AI di workspace untuk membuatkan 5–10 soal latihan{" "}
                  <strong>{day.category}</strong> dari Bank Soal kamu.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-2.5">
                {day.practiceSessions.map((p) => (
                  <Link
                    key={p.id}
                    href={`/latihan/${p.id}`}
                    className="block rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs transition hover:border-indigo-400"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">{p.title}</span>
                      {p.status === "COMPLETED" ? (
                        <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">
                          {p.score}/{p.maxScore}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white">
                          <Play className="h-3 w-3" /> Kerjakan
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {p.totalQuestions} Soal • {formatDateId(p.completedAt || p.createdAt)}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add Material Modal */}
      {showAddMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Tambah Materi — {day.dayName} ({day.category})
              </h3>
              <button
                onClick={() => setShowAddMaterial(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateMaterial} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Judul Materi
                </label>
                <input
                  type="text"
                  required
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder="Contoh: Trik Cepat Silogisme & Penarikan Kesimpulan"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Ringkasan Singkat (Opsional)
                </label>
                <input
                  type="text"
                  value={matSummary}
                  onChange={(e) => setMatSummary(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Isi Materi (Mendukung Markdown)
                </label>
                <textarea
                  rows={7}
                  required
                  value={matContent}
                  onChange={(e) => setMatContent(e.target.value)}
                  placeholder="Tulis catatan materi, rumus cepat, atau poin penting..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddMaterial(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingMaterial}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {savingMaterial && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Simpan Materi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Import Practice JSON Modal */}
      {showImportPractice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Import Paket Latihan Soal (JSON)
              </h3>
              <button
                onClick={() => setShowImportPractice(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleImportPractice} className="mt-3 space-y-3">
              <textarea
                rows={8}
                required
                value={practiceJson}
                onChange={(e) => setPracticeJson(e.target.value)}
                placeholder='{"title": "Latihan TWK", "questions": [{"category":"TWK","prompt":"...","options":[{"label":"A","text":"...","score":5}],"correctOption":"A","fastExplanation":"..."}]}'
                className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportPractice(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={importingPractice}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {importingPractice ? "Mengimport..." : "Import & Mulai Latihan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
