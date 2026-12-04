"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FolderOpen,
  ArrowRight,
  Calendar,
  Pencil,
  Plus,
  Sparkles,
  Trophy,
  X,
  Layers,
} from "lucide-react";
import { CATEGORY_STYLES } from "@/lib/constants";

interface MaterialPreview {
  id: string;
  title: string;
  topicKey: string | null;
  category: string;
  summary: string | null;
  isCompleted: boolean;
}

interface PracticePreview {
  id: string;
  title: string;
  category: string;
  totalQuestions: number;
  status: string;
  score: number | null;
  maxScore: number | null;
}

interface DaySchedule {
  id: number;
  weekNumber: number;
  dayOfWeek: number;
  dayName: string;
  category: string;
  isExamDay: boolean;
  title: string;
  description: string | null;
  materials: MaterialPreview[];
  practiceSessions: PracticePreview[];
}

interface WeekTab {
  weekNumber: number;
  materialCount: number;
  practiceCount: number;
}

interface ExamSummary {
  id: string;
  title: string;
  status: string;
  totalScore: number | null;
  passedAll: boolean | null;
  completedAt: string | null;
}

interface StatusInfo {
  todayDayOfWeek: number;
  isWeekend: boolean;
  stats: {
    bankCount: number;
    materialCount: number;
    examCount: number;
    practiceCount: number;
  };
}

interface CoveredTopic {
  id: string;
  category: string;
  topicKey: string | null;
  title: string;
  isCompleted: boolean;
  daySchedule: { weekNumber: number; dayOfWeek: number; dayName: string };
}

function KanbanDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialWeek = Math.max(1, Number(searchParams.get("week") || "1") || 1);

  const [selectedWeek, setSelectedWeek] = useState<number>(initialWeek);
  const [weeks, setWeeks] = useState<WeekTab[]>([]);
  const [schedules, setSchedules] = useState<DaySchedule[]>([]);
  const [exams, setExams] = useState<ExamSummary[]>([]);
  const [status, setStatus] = useState<StatusInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingDay, setEditingDay] = useState<DaySchedule | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [addingWeek, setAddingWeek] = useState(false);

  // Topic memory modal
  const [showTopicsModal, setShowTopicsModal] = useState(false);
  const [coveredTopics, setCoveredTopics] = useState<CoveredTopic[]>([]);

  async function loadAll(weekNum: number) {
    setLoading(true);
    try {
      const [schedRes, statusRes, examRes] = await Promise.all([
        fetch(`/api/schedule?week=${weekNum}`).then((r) => r.json()),
        fetch("/api/status").then((r) => r.json()),
        fetch("/api/exams").then((r) => r.json()),
      ]);
      setWeeks(schedRes.weeks || []);
      setSchedules(schedRes.schedules || []);
      setStatus(statusRes);
      setExams(examRes.exams || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll(selectedWeek);
  }, [selectedWeek]);

  function handleSelectWeek(weekNum: number) {
    setSelectedWeek(weekNum);
    router.replace(`/?week=${weekNum}`, { scroll: false });
  }

  async function handleAddWeek() {
    setAddingWeek(true);
    try {
      const res = await fetch("/api/schedule", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.weekNumber) {
        handleSelectWeek(data.weekNumber);
      }
    } finally {
      setAddingWeek(false);
    }
  }

  async function openTopicsMemory() {
    setShowTopicsModal(true);
    const res = await fetch("/api/materials");
    const data = await res.json();
    setCoveredTopics(data.materials || []);
  }

  async function handleSaveSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!editingDay) return;
    setSavingEdit(true);
    try {
      await fetch("/api/schedule", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingDay.id,
          category: editingDay.category,
          title: editingDay.title,
          description: editingDay.description,
        }),
      });
      setEditingDay(null);
      await loadAll(selectedWeek);
    } finally {
      setSavingEdit(false);
    }
  }

  const latestCompletedExam = exams.find((e) => e.status === "COMPLETED");

  return (
    <div className="space-y-6">
      {/* Header & Stats */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600">
            <Calendar className="h-4 w-4" />
            Kurikulum Multi-Minggu SKD CPNS ({weeks.length || 6} Minggu)
          </div>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            Kanban Belajar — Minggu {selectedWeek}
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Setiap minggu berisi topik materi &amp; latihan soal yang berbeda-beda dan tersimpan
            permanen agar tidak mengulang materi yang sudah dibahas.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link
            href="/bank-soal"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 transition hover:border-indigo-300 hover:bg-indigo-50/40"
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <FolderOpen className="h-3.5 w-3.5 text-indigo-500" />
              Bank Soal
            </div>
            <div className="mt-1 text-lg font-bold text-slate-900">
              {status?.stats.bankCount ?? 0}
              <span className="ml-1 text-xs font-normal text-slate-500">file</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={openTopicsMemory}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:border-blue-300 hover:bg-blue-50/40"
          >
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <BookOpen className="h-3.5 w-3.5 text-blue-500" />
              Memori Materi
            </div>
            <div className="mt-1 text-lg font-bold text-slate-900">
              {status?.stats.materialCount ?? 0}
              <span className="ml-1 text-xs font-normal text-slate-500">topik</span>
            </div>
          </button>

          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Latsol Selesai
            </div>
            <div className="mt-1 text-lg font-bold text-slate-900">
              {status?.stats.practiceCount ?? 0}
            </div>
          </div>

          <Link
            href="/ujian"
            className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 transition hover:border-amber-400"
          >
            <div className="flex items-center gap-1.5 text-xs text-amber-800">
              <Trophy className="h-3.5 w-3.5 text-amber-600" />
              Ujian Selesai
            </div>
            <div className="mt-1 text-lg font-bold text-amber-950">
              {status?.stats.examCount ?? 0}
            </div>
          </Link>
        </div>
      </div>

      {/* Multi-Week Selector Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5">
          {weeks.map((w) => {
            const active = w.weekNumber === selectedWeek;
            return (
              <button
                key={w.weekNumber}
                type="button"
                onClick={() => handleSelectWeek(w.weekNumber)}
                className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                <span>Minggu {w.weekNumber}</span>
                {w.materialCount > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                      active ? "bg-white/20 text-white" : "bg-white text-indigo-700"
                    }`}
                  >
                    {w.materialCount}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleAddWeek}
            disabled={addingWeek}
            className="inline-flex items-center gap-1 rounded-xl border border-dashed border-slate-300 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-indigo-400 hover:text-indigo-700 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Minggu
          </button>
        </div>

        <button
          type="button"
          onClick={openTopicsMemory}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50/50"
        >
          <Layers className="h-3.5 w-3.5 text-indigo-600" />
          Lihat Semua Topik Tersimpan
        </button>
      </div>

      {/* Kanban Board (7 Days of Selected Week) */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
          {schedules.map((day) => {
            const style = CATEGORY_STYLES[day.category] || CATEGORY_STYLES.UMUM;
            const isToday = status?.todayDayOfWeek === day.dayOfWeek;

            return (
              <div
                key={day.id}
                className={`flex flex-col rounded-2xl border border-slate-200 border-t-4 ${style.border} bg-white shadow-sm transition hover:shadow-md ${
                  isToday ? "ring-2 ring-indigo-500/40" : ""
                }`}
              >
                {/* Column Header */}
                <div className="border-b border-slate-100 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-base font-bold text-slate-900">{day.dayName}</h2>
                      {isToday && (
                        <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          HARI INI
                        </span>
                      )}
                    </div>
                    <button
                      onClick={() => setEditingDay(day)}
                      title="Edit jadwal hari ini"
                      className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-2 flex items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${style.badge}`}
                    >
                      {day.category}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">
                      M{day.weekNumber}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-xs font-medium text-slate-700">
                    {day.title}
                  </p>
                </div>

                {/* Column Cards Body */}
                <div className="flex flex-1 flex-col gap-2.5 p-3">
                  {day.isExamDay ? (
                    <>
                      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                          <ClipboardCheck className="h-4 w-4 text-amber-600" />
                          Simulasi CAT SKD
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-amber-800">
                          110 soal (30 TWK, 35 TIU, 45 TKP) • 100 menit • History nilai &amp;
                          pembahasan tersimpan otomatis.
                        </p>
                      </div>

                      {latestCompletedExam ? (
                        <Link
                          href={`/ujian/${latestCompletedExam.id}`}
                          className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs transition hover:border-indigo-300"
                        >
                          <div className="text-[10px] font-semibold uppercase text-slate-500">
                            Ujian Terakhir
                          </div>
                          <div className="mt-0.5 font-semibold text-slate-800">
                            Skor: {latestCompletedExam.totalScore ?? 0} / 550
                          </div>
                          <div
                            className={`mt-1 text-[11px] font-medium ${
                              latestCompletedExam.passedAll
                                ? "text-emerald-600"
                                : "text-rose-600"
                            }`}
                          >
                            {latestCompletedExam.passedAll
                              ? "Lulus Passing Grade"
                              : "Belum Memenuhi PG"}
                          </div>
                        </Link>
                      ) : (
                        <div className="rounded-xl border border-dashed border-slate-200 p-3 text-center text-[11px] text-slate-400">
                          Belum ada riwayat ujian mingguan
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          <span>Materi ({day.materials.length})</span>
                        </div>
                        {day.materials.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-slate-200 p-2.5 text-center text-[11px] text-slate-400">
                            Belum ada materi
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {day.materials.slice(0, 3).map((m) => (
                              <Link
                                key={m.id}
                                href={`/hari/${day.dayOfWeek}?week=${day.weekNumber}`}
                                className="block rounded-xl border border-slate-200 bg-slate-50/80 p-2 text-xs transition hover:border-indigo-300 hover:bg-white"
                              >
                                <div className="flex items-start gap-1.5">
                                  <CheckCircle2
                                    className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                      m.isCompleted ? "text-emerald-500" : "text-slate-300"
                                    }`}
                                  />
                                  <span className="line-clamp-2 font-medium text-slate-700">
                                    {m.title}
                                  </span>
                                </div>
                              </Link>
                            ))}
                            {day.materials.length > 3 && (
                              <div className="text-center text-[11px] text-slate-400">
                                +{day.materials.length - 3} materi lainnya
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-1">
                        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                          Latihan ({day.practiceSessions.length})
                        </div>
                        {day.practiceSessions.length === 0 ? (
                          <div className="rounded-xl border border-dashed border-slate-200 p-2.5 text-center text-[11px] text-slate-400">
                            Belum ada latihan
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {day.practiceSessions.slice(0, 2).map((p) => (
                              <Link
                                key={p.id}
                                href={`/latihan/${p.id}`}
                                className="block rounded-xl border border-slate-200 bg-white p-2 text-xs transition hover:border-indigo-300"
                              >
                                <div className="flex items-center justify-between gap-1">
                                  <span className="truncate font-medium text-slate-700">
                                    {p.totalQuestions} Soal
                                  </span>
                                  {p.status === "COMPLETED" ? (
                                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                      {p.score}/{p.maxScore}
                                    </span>
                                  ) : (
                                    <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                                      Kerjakan
                                    </span>
                                  )}
                                </div>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Column Footer Action */}
                <div className="border-t border-slate-100 p-3">
                  {day.isExamDay ? (
                    <Link
                      href="/ujian"
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-600"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      Buka Ujian SKD
                    </Link>
                  ) : (
                    <Link
                      href={`/hari/${day.dayOfWeek}?week=${day.weekNumber}`}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
                    >
                      <span>Buka &amp; Latihan</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Quick Guide Banner */}
      <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 text-sm text-indigo-950">
        <div className="font-semibold">Alur Penggunaan Kurikulum 6 Minggu (100% Lokal):</div>
        <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-xs text-indigo-900 sm:text-sm">
          <li>
            Upload PDF/Gambar bank soal di menu{" "}
            <Link href="/bank-soal" className="font-semibold underline">
              Bank Soal &amp; Materi
            </Link>{" "}
            (atau taruh langsung di folder{" "}
            <code className="rounded bg-white px-1 py-0.5">storage/bank-soal/</code>).
          </li>
          <li>
            Minta asisten AI di workspace merangkum soal-soal tersebut menjadi{" "}
            <strong>materi efektif + latsol harian untuk Minggu 1 s/d Minggu 6</strong> (tanpa
            mengulang topik yang sudah pernah dibuat).
          </li>
          <li>
            Semua materi minggu sebelumnya tetap tersimpan di tab{" "}
            <strong>Minggu 1 – Minggu 6</strong> dan tercatat di <strong>Memori Topik</strong>.
          </li>
          <li>
            Setiap Sabtu/Minggu, buka{" "}
            <Link href="/ujian" className="font-semibold underline">
              Ujian Mingguan
            </Link>{" "}
            untuk mengerjakan simulasi CAT SKD 110 soal (100 menit).
          </li>
        </ol>
      </div>

      {/* Edit Day Modal */}
      {editingDay && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Edit Jadwal Minggu {editingDay.weekNumber} — {editingDay.dayName}
              </h3>
              <button
                onClick={() => setEditingDay(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSchedule} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Kategori</label>
                <select
                  value={editingDay.category}
                  onChange={(e) => setEditingDay({ ...editingDay, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                >
                  <option value="TWK">TWK</option>
                  <option value="TIU">TIU</option>
                  <option value="TKP">TKP</option>
                  <option value="CAMPURAN">CAMPURAN</option>
                  <option value="UJIAN">UJIAN</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Judul Fokus Hari
                </label>
                <input
                  type="text"
                  value={editingDay.title}
                  onChange={(e) => setEditingDay({ ...editingDay, title: e.target.value })}
                  required
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Deskripsi / Target
                </label>
                <textarea
                  rows={3}
                  value={editingDay.description || ""}
                  onChange={(e) => setEditingDay({ ...editingDay, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingDay(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {savingEdit ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Memori Topik Tersimpan Modal */}
      {showTopicsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="flex max-h-[80vh] w-full max-w-2xl flex-col rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Memori Topik Materi Tersimpan ({coveredTopics.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Daftar seluruh materi yang sudah pernah di-generate di semua minggu agar
                  generate berikutnya selalu membahas topik baru.
                </p>
              </div>
              <button
                onClick={() => setShowTopicsModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex-1 space-y-2 overflow-y-auto pr-1">
              {coveredTopics.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-400">
                  Belum ada materi yang pernah di-generate.
                </div>
              ) : (
                coveredTopics.map((t) => {
                  const st = CATEGORY_STYLES[t.category] || CATEGORY_STYLES.UMUM;
                  return (
                    <Link
                      key={t.id}
                      href={`/hari/${t.daySchedule.dayOfWeek}?week=${t.daySchedule.weekNumber}`}
                      onClick={() => setShowTopicsModal(false)}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 transition hover:border-indigo-300 hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${st.badge}`}
                        >
                          {t.category}
                        </span>
                        <div>
                          <div className="text-xs font-bold text-slate-800">{t.title}</div>
                          <div className="text-[11px] text-slate-500">
                            Minggu {t.daySchedule.weekNumber} • {t.daySchedule.dayName}
                          </div>
                        </div>
                      </div>
                      {t.isCompleted && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                      )}
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function KanbanDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      }
    >
      <KanbanDashboardContent />
    </Suspense>
  );
}
