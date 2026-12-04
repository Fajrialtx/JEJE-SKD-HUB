"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  Play,
  Trash2,
  Trophy,
  Upload,
  X,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { formatDateId, isWeekendToday, SKD_CONFIG } from "@/lib/constants";

interface ExamHistoryItem {
  id: string;
  title: string;
  weekLabel: string;
  status: string;
  durationMinutes: number;
  totalQuestions: number;
  twkScore: number | null;
  tiuScore: number | null;
  tkpScore: number | null;
  totalScore: number | null;
  passedTwk: boolean | null;
  passedTiu: boolean | null;
  passedTkp: boolean | null;
  passedAll: boolean | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

export default function WeeklyExamHubPage() {
  const router = useRouter();
  const [exams, setExams] = useState<ExamHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showImport, setShowImport] = useState(false);
  const [examJson, setExamJson] = useState("");
  const [importing, setImporting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const weekend = isWeekendToday();

  async function loadExams() {
    setLoading(true);
    try {
      const res = await fetch("/api/exams");
      const data = await res.json();
      setExams(data.exams || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExams();
  }, []);

  async function handleImportExam(e: React.FormEvent) {
    e.preventDefault();
    setImporting(true);
    setErrorMsg(null);
    try {
      const parsed = JSON.parse(examJson);
      const questions = Array.isArray(parsed) ? parsed : parsed.questions;
      const res = await fetch("/api/exams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: parsed.title,
          weekLabel: parsed.weekLabel,
          durationMinutes: parsed.durationMinutes,
          questions,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || "Gagal import paket ujian");
        return;
      }
      setShowImport(false);
      setExamJson("");
      router.push(`/ujian/${data.exam.id}`);
    } catch {
      setErrorMsg("Format JSON tidak valid.");
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Hapus riwayat ujian ini?")) return;
    await fetch(`/api/exams/${id}`, { method: "DELETE" });
    await loadExams();
  }

  const completedExams = exams.filter((e) => e.status === "COMPLETED");
  const bestScore = completedExams.reduce(
    (max, e) => Math.max(max, e.totalScore ?? 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-indigo-50/40 p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-100/80 px-3 py-1 text-xs font-semibold text-amber-900">
              <CalendarCheck className="h-3.5 w-3.5" />
              {weekend
                ? "Hari Ini Jadwal Ujian Mingguan (Sabtu/Minggu)!"
                : "Jadwal Utama: Sabtu & Minggu"}
            </div>
            <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
              Simulasi CAT SKD CPNS Mingguan
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Paket ujian mingguan disusun dari Bank Soal lokal kamu lengkap dengan kunci jawaban
              dan <strong>cara pengerjaan cepat &amp; efektif</strong>, lalu dikerjakan dengan
              tampilan dan aturan CAT BKN sesungguhnya.
            </p>

            <div className="mt-4 flex flex-wrap gap-3 text-xs font-medium text-slate-700">
              <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                Total: <strong>{SKD_CONFIG.TOTAL_QUESTIONS} Soal</strong>
              </span>
              <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5">
                Waktu: <strong>{SKD_CONFIG.DURATION_MINUTES} Menit</strong>
              </span>
              <span className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-rose-800">
                TWK: 30 soal (PG 65)
              </span>
              <span className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-blue-800">
                TIU: 35 soal (PG 80)
              </span>
              <span className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-emerald-800">
                TKP: 45 soal (PG 166)
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 sm:min-w-[260px]">
            <button
              type="button"
              onClick={() => setShowImport(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Upload className="h-4 w-4" />
              Import Paket Ujian (JSON)
            </button>
            <p className="text-center text-[11px] text-slate-500">
              Atau minta asisten AI di workspace untuk langsung memasukkan paket ujian 110 soal ke
              halaman ini.
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Total Ujian Selesai</div>
          <div className="mt-1 text-2xl font-bold text-slate-900">
            {completedExams.length}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Skor Tertinggi</div>
          <div className="mt-1 flex items-baseline gap-1.5">
            <span className="text-2xl font-bold text-indigo-700">{bestScore}</span>
            <span className="text-xs text-slate-400">/ 550</span>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="text-xs font-medium text-slate-500">Lulus Passing Grade</div>
          <div className="mt-1 text-2xl font-bold text-emerald-600">
            {completedExams.filter((e) => e.passedAll).length}x
          </div>
        </div>
      </div>

      {/* History List */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-4">
          <Trophy className="h-5 w-5 text-amber-500" />
          <h2 className="text-base font-bold text-slate-900">
            Daftar Paket &amp; History Ujian Mingguan ({exams.length})
          </h2>
        </div>

        {loading ? (
          <div className="flex h-36 items-center justify-center text-sm text-slate-400">
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Memuat history ujian...
          </div>
        ) : exams.length === 0 ? (
          <div className="py-12 text-center">
            <ClipboardCheck className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              Belum ada paket atau riwayat ujian mingguan
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Setiap Sabtu/Minggu, minta asisten AI di workspace untuk men-generate paket ujian
              CAT SKD 110 soal dari Bank Soal kamu, nanti paketnya langsung muncul di sini.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {exams.map((exam) => (
              <div
                key={exam.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 md:flex-row md:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{exam.title}</span>
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {exam.weekLabel}
                    </span>
                    {exam.status === "COMPLETED" ? (
                      exam.passedAll ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" /> LULUS PG
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                          <XCircle className="h-3.5 w-3.5" /> BELUM PG
                        </span>
                      )
                    ) : (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                        {exam.status === "IN_PROGRESS" ? "Sedang Berlangsung" : "Siap Dikerjakan"}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    {exam.completedAt
                      ? `Dikerjakan pada: ${formatDateId(exam.completedAt)}`
                      : `Dibuat pada: ${formatDateId(exam.createdAt)}`}{" "}
                    • {exam.totalQuestions} Soal • {exam.durationMinutes} Menit
                  </div>

                  {exam.status === "COMPLETED" && (
                    <div className="mt-2.5 flex flex-wrap gap-2 text-xs">
                      <span
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          exam.passedTwk
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        TWK: {exam.twkScore}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          exam.passedTiu
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        TIU: {exam.tiuScore}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          exam.passedTkp
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        TKP: {exam.tkpScore}
                      </span>
                      <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 font-bold text-indigo-800">
                        Total: {exam.totalScore}
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    href={`/ujian/${exam.id}`}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      exam.status === "COMPLETED"
                        ? "bg-slate-900 text-white hover:bg-indigo-600"
                        : "bg-indigo-600 text-white hover:bg-indigo-700"
                    }`}
                  >
                    <Play className="h-3.5 w-3.5" />
                    {exam.status === "COMPLETED"
                      ? "Lihat Nilai & Pembahasan"
                      : exam.status === "IN_PROGRESS"
                      ? "Lanjutkan Ujian"
                      : "Mulai Ujian"}
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(exam.id)}
                    className="rounded-xl p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    title="Hapus sesi ujian"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Import Exam JSON Modal */}
      {showImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                Import Paket Ujian SKD (JSON)
              </h3>
              <button
                onClick={() => setShowImport(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleImportExam} className="mt-3 space-y-3">
              <textarea
                rows={8}
                required
                value={examJson}
                onChange={(e) => setExamJson(e.target.value)}
                placeholder='{"title":"Simulasi CAT SKD Minggu 1","durationMinutes":100,"questions":[...]}'
                className="w-full rounded-xl border border-slate-300 p-3 font-mono text-xs focus:border-indigo-500 focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowImport(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={importing}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                >
                  {importing ? "Mengimport..." : "Import Paket Ujian"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
