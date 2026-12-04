"use client";

import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Lightbulb,
  Loader2,
  Play,
  Send,
  Trophy,
  XCircle,
} from "lucide-react";
import {
  CATEGORY_STYLES,
  formatDateId,
  SKD_CONFIG,
  type QuestionOption,
} from "@/lib/constants";
import { QuestionVisual } from "@/components/QuestionVisual";

interface ExamQuestion {
  id: string;
  orderNumber: number;
  category: string;
  subTopic: string | null;
  prompt: string;
  visualSvg?: string | null;
  imageUrl?: string | null;
  options: QuestionOption[];
  userAnswer: string | null;
  isDoubtful: boolean;
  correctOption?: string;
  fastExplanation?: string;
  earnedScore?: number | null;
}

interface ExamDetail {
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
  remainingSeconds: number;
  startedAt: string | null;
  completedAt: string | null;
  questions: ExamQuestion[];
}

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
}

export default function ExamCatRunnerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [exam, setExam] = useState<ExamDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [doubtful, setDoubtful] = useState<Record<string, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(6000);
  const [submitting, setSubmitting] = useState(false);
  const [reviewFilter, setReviewFilter] = useState("ALL");

  const remainingRef = useRef(remainingSeconds);
  remainingRef.current = remainingSeconds;

  async function loadExam() {
    setLoading(true);
    try {
      const res = await fetch(`/api/exams/${id}`);
      const data = await res.json();
      if (res.ok && data.exam) {
        setExam(data.exam);
        setRemainingSeconds(data.exam.remainingSeconds);
        const initAns: Record<string, string> = {};
        const initDoubt: Record<string, boolean> = {};
        for (const q of data.exam.questions) {
          if (q.userAnswer) initAns[q.id] = q.userAnswer;
          if (q.isDoubtful) initDoubt[q.id] = true;
        }
        setAnswers(initAns);
        setDoubtful(initDoubt);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadExam();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Countdown timer while IN_PROGRESS
  useEffect(() => {
    if (!exam || exam.status !== "IN_PROGRESS") return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Periodically persist remainingSeconds every 15s
    const syncTimer = setInterval(() => {
      fetch(`/api/exams/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ remainingSeconds: remainingRef.current }),
      }).catch(() => {});
    }, 15000);

    return () => {
      clearInterval(timer);
      clearInterval(syncTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam?.status, id]);

  async function handleStartExam() {
    const res = await fetch(`/api/exams/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "start" }),
    });
    if (res.ok) {
      setExam((prev) => (prev ? { ...prev, status: "IN_PROGRESS" } : prev));
    }
  }

  function handleSelectOption(questionId: string, label: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: label }));
    fetch(`/api/exams/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questionId,
        userAnswer: label,
        remainingSeconds: remainingRef.current,
      }),
    }).catch(() => {});
  }

  function handleToggleDoubtful(questionId: string) {
    const nextVal = !doubtful[questionId];
    setDoubtful((prev) => ({ ...prev, [questionId]: nextVal }));
    fetch(`/api/exams/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, isDoubtful: nextVal }),
    }).catch(() => {});
  }

  async function handleSubmitExam(auto = false) {
    if (!exam || submitting) return;
    const answeredCount = Object.keys(answers).length;
    if (
      !auto &&
      !confirm(
        `Kamu sudah menjawab ${answeredCount} dari ${exam.totalQuestions} soal. Yakin ingin mengakhiri ujian dan melihat hasil?`
      )
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/exams/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          remainingSeconds: remainingRef.current,
        }),
      });
      const data = await res.json();
      if (res.ok && data.exam) {
        setExam(data.exam);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        Memuat sesi ujian CAT SKD...
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-600">Sesi ujian tidak ditemukan.</p>
        <Link href="/ujian" className="mt-3 inline-block text-sm font-semibold text-indigo-600">
          ← Kembali ke Ujian Mingguan
        </Link>
      </div>
    );
  }

  // ==================== MODE 1: READY (PRE-EXAM BRIEFING) ====================
  if (exam.status === "READY") {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <Link
          href="/ujian"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Ujian Mingguan
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-slate-900">{exam.title}</h1>
        <p className="mt-1 text-sm text-slate-600">
          Semua soal beserta kunci jawaban dan cara pengerjaan cepat sudah siap di database.
          Timer akan mulai berjalan begitu kamu klik <strong>Mulai Ujian</strong>.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Total Soal</div>
            <div className="mt-1 text-xl font-bold text-slate-900">
              {exam.totalQuestions} Soal
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Durasi Waktu</div>
            <div className="mt-1 text-xl font-bold text-slate-900">
              {exam.durationMinutes} Menit
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="text-xs text-slate-500">Passing Grade SKD</div>
            <div className="mt-1 text-sm font-bold text-slate-900">
              65 / 80 / 166
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleStartExam}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Play className="h-4 w-4" />
          Mulai Ujian CAT Sekarang
        </button>
      </div>
    );
  }

  // ==================== MODE 2: COMPLETED (SCORE + FULL REVIEW) ====================
  if (exam.status === "COMPLETED") {
    const filteredQuestions = exam.questions.filter((q) => {
      if (reviewFilter === "ALL") return true;
      if (reviewFilter === "WRONG") {
        if (q.category === "TKP") return (q.earnedScore ?? 0) < 5;
        return q.userAnswer !== q.correctOption;
      }
      return q.category === reviewFilter;
    });

    const isFull = exam.totalQuestions === SKD_CONFIG.TOTAL_QUESTIONS;

    return (
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Link
            href="/ujian"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke History Ujian
          </Link>

          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{exam.title}</h1>
              <p className="mt-1 text-xs text-slate-500">
                Diselesaikan pada: {formatDateId(exam.completedAt)} • Minggu {exam.weekLabel}
              </p>
            </div>

            <div
              className={`inline-flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold ${
                exam.passedAll
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {exam.passedAll ? (
                <>
                  <Trophy className="h-5 w-5" /> LULUS PASSING GRADE
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5" /> BELUM MEMENUHI PG
                </>
              )}
            </div>
          </div>

          {/* Score Breakdown Cards */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-rose-800">
                <span>TWK</span>
                <span>{exam.passedTwk ? "Lulus" : "Kurang"}</span>
              </div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {exam.twkScore ?? 0}
              </div>
              <div className="text-[11px] text-slate-500">
                {isFull ? "PG: 65 • Maks: 150" : "Proporsional"}
              </div>
            </div>

            <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-blue-800">
                <span>TIU</span>
                <span>{exam.passedTiu ? "Lulus" : "Kurang"}</span>
              </div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {exam.tiuScore ?? 0}
              </div>
              <div className="text-[11px] text-slate-500">
                {isFull ? "PG: 80 • Maks: 175" : "Proporsional"}
              </div>
            </div>

            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-800">
                <span>TKP</span>
                <span>{exam.passedTkp ? "Lulus" : "Kurang"}</span>
              </div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900">
                {exam.tkpScore ?? 0}
              </div>
              <div className="text-[11px] text-slate-500">
                {isFull ? "PG: 166 • Maks: 225" : "Proporsional"}
              </div>
            </div>

            <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
              <div className="text-xs font-semibold text-indigo-800">TOTAL SKOR</div>
              <div className="mt-1 text-2xl font-extrabold text-indigo-950">
                {exam.totalScore ?? 0}
              </div>
              <div className="text-[11px] text-indigo-700">
                Maks: {exam.totalQuestions * 5}
              </div>
            </div>
          </div>
        </div>

        {/* Review Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm">
          <span className="text-sm font-bold text-slate-800">
            Pembahasan & Cara Pengerjaan Efektif ({filteredQuestions.length} Soal)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "ALL", label: "Semua" },
              { id: "TWK", label: "TWK" },
              { id: "TIU", label: "TIU" },
              { id: "TKP", label: "TKP" },
              { id: "WRONG", label: "Salah / Belum Poin 5" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  reviewFilter === tab.id
                    ? "bg-indigo-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Questions Review List */}
        <div className="space-y-4">
          {filteredQuestions.map((q) => {
            const catStyle = CATEGORY_STYLES[q.category] || CATEGORY_STYLES.UMUM;
            const isCorrect = q.userAnswer === q.correctOption;

            return (
              <div
                key={q.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                      {q.orderNumber}
                    </span>
                    <span
                      className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${catStyle.badge}`}
                    >
                      {q.category}
                    </span>
                    {q.subTopic && (
                      <span className="text-xs text-slate-500">• {q.subTopic}</span>
                    )}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      q.category === "TKP"
                        ? "bg-indigo-100 text-indigo-800"
                        : isCorrect
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-rose-100 text-rose-700"
                    }`}
                  >
                    {q.category === "TKP" ? (
                      <>Poin Kamu: +{q.earnedScore ?? 0}</>
                    ) : isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Benar (+5)
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" />{" "}
                        {q.userAnswer ? `Salah (Jawabanmu: ${q.userAnswer})` : "Tidak Dijawab"}
                      </>
                    )}
                  </span>
                </div>

                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                  {q.prompt}
                </p>

                <QuestionVisual
                  visualSvg={q.visualSvg}
                  imageUrl={q.imageUrl}
                  variant="prompt"
                  alt={`Gambar soal nomor ${q.orderNumber}`}
                />

                {(() => {
                  const hasVisualOpts = q.options.some((o) => o.visualSvg || o.imageUrl);
                  return (
                    <div
                      className={
                        hasVisualOpts
                          ? "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-5"
                          : "mt-3 space-y-1.5"
                      }
                    >
                      {q.options.map((opt) => {
                        const isUser = q.userAnswer === opt.label;
                        const isBest = opt.label === q.correctOption;

                        let cls = "border-slate-200 bg-slate-50/50";
                        if (isBest) cls = "border-emerald-500 bg-emerald-50";
                        else if (isUser && !isBest) cls = "border-rose-400 bg-rose-50";

                        return (
                          <div
                            key={opt.label}
                            className={`flex ${
                              hasVisualOpts
                                ? "flex-col gap-1.5"
                                : "items-start justify-between gap-2"
                            } rounded-xl border p-2.5 text-xs sm:text-sm ${cls}`}
                          >
                            <div className="flex items-start gap-2">
                              <span className="font-bold text-slate-700">{opt.label}.</span>
                              {!hasVisualOpts && (
                                <span className="text-slate-800">{opt.text}</span>
                              )}
                            </div>
                            {hasVisualOpts && (
                              <>
                                <QuestionVisual
                                  visualSvg={opt.visualSvg}
                                  imageUrl={opt.imageUrl}
                                  variant="option"
                                  alt={`Opsi ${opt.label}`}
                                />
                                {opt.text && opt.text !== `Opsi ${opt.label}` && (
                                  <span className="text-center text-xs text-slate-700">
                                    {opt.text}
                                  </span>
                                )}
                              </>
                            )}
                            {q.category === "TKP" && (
                              <span className="shrink-0 rounded bg-white px-2 py-0.5 text-xs font-bold text-slate-700">
                                Poin {opt.score}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}

                {q.fastExplanation && (
                  <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-900">
                      <Lightbulb className="h-4 w-4 text-amber-600" />
                      Kunci ({q.correctOption}) & Cara Pengerjaan Cepat / Efektif
                    </div>
                    <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-amber-950 sm:text-sm">
                      {q.fastExplanation}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ==================== MODE 3: IN_PROGRESS (AUTHENTIC CAT BKN UI) ====================
  const currentQ = exam.questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const catStyle = CATEGORY_STYLES[currentQ.category] || CATEGORY_STYLES.UMUM;
  const lowTime = remainingSeconds < 300;

  return (
    <div className="space-y-4">
      {/* CAT Sticky Top Bar */}
      <div className="sticky top-[61px] z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white/95 px-5 py-3 shadow-sm backdrop-blur">
        <div>
          <div className="text-sm font-bold text-slate-900">{exam.title}</div>
          <div className="text-xs text-slate-500">
            Terjawab: <strong className="text-emerald-700">{answeredCount}</strong> /{" "}
            {exam.totalQuestions} • Belum:{" "}
            <strong>{exam.totalQuestions - answeredCount}</strong>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-mono text-base font-bold ${
              lowTime
                ? "animate-pulse border-rose-300 bg-rose-50 text-rose-700"
                : "border-slate-200 bg-slate-900 text-white"
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatTimer(remainingSeconds)}
          </div>

          <button
            type="button"
            onClick={() => handleSubmitExam(false)}
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60 sm:text-sm"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Selesai Ujian
          </button>
        </div>
      </div>

      {/* Main CAT Split Layout */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Active Question */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold text-white">
                Soal No. {currentQ.orderNumber}
              </span>
              <span
                className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${catStyle.badge}`}
              >
                {currentQ.category}
              </span>
              {currentQ.subTopic && (
                <span className="text-xs text-slate-500">• {currentQ.subTopic}</span>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleToggleDoubtful(currentQ.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-xs font-semibold transition ${
                doubtful[currentQ.id]
                  ? "border-amber-400 bg-amber-100 text-amber-900"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Flag className="h-3.5 w-3.5" />
              {doubtful[currentQ.id] ? "Ditandai Ragu-ragu" : "Tandai Ragu-ragu"}
            </button>
          </div>

          <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-slate-800">
            {currentQ.prompt}
          </p>

          <QuestionVisual
            visualSvg={currentQ.visualSvg}
            imageUrl={currentQ.imageUrl}
            variant="prompt"
            alt={`Gambar soal nomor ${currentQ.orderNumber}`}
          />

          {(() => {
            const hasVisualOpts = currentQ.options.some((o) => o.visualSvg || o.imageUrl);
            return (
              <div
                className={
                  hasVisualOpts
                    ? "mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5"
                    : "mt-6 space-y-2.5"
                }
              >
                {currentQ.options.map((opt) => {
                  const selected = answers[currentQ.id] === opt.label;
                  return (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleSelectOption(currentQ.id, opt.label)}
                      className={`flex w-full ${
                        hasVisualOpts ? "flex-col items-stretch gap-2" : "items-start gap-3"
                      } rounded-xl border p-3.5 text-left text-sm transition ${
                        selected
                          ? "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600"
                          : "border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-bold ${
                          selected
                            ? "border-indigo-600 bg-indigo-600 text-white"
                            : "border-slate-300 bg-white text-slate-700"
                        }`}
                      >
                        {opt.label}
                      </span>
                      {hasVisualOpts ? (
                        <>
                          <QuestionVisual
                            visualSvg={opt.visualSvg}
                            imageUrl={opt.imageUrl}
                            variant="option"
                            alt={`Opsi ${opt.label}`}
                          />
                          {opt.text && opt.text !== `Opsi ${opt.label}` && (
                            <span className="text-center text-xs text-slate-800">
                              {opt.text}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-slate-800">{opt.text}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })()}

          {/* Navigation Footer */}
          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Sebelumnya
            </button>

            <button
              type="button"
              disabled={currentIdx >= exam.questions.length - 1}
              onClick={() =>
                setCurrentIdx((i) => Math.min(exam.questions.length - 1, i + 1))
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"
            >
              Simpan & Lanjutkan
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Right: CAT Question Number Grid (1 - 110) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:col-span-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Navigasi Soal ({exam.totalQuestions})
          </h3>

          <div className="mt-2.5 flex flex-wrap gap-2 text-[11px] text-slate-600">
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-emerald-500" /> Dijawab
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded bg-amber-400" /> Ragu
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-3 w-3 rounded border border-slate-300 bg-white" /> Belum
            </span>
          </div>

          <div className="mt-3 grid max-h-[460px] grid-cols-6 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-8 lg:grid-cols-5 xl:grid-cols-6">
            {exam.questions.map((q, idx) => {
              const isCurrent = idx === currentIdx;
              const isAnswered = Boolean(answers[q.id]);
              const isDoubt = Boolean(doubtful[q.id]);

              let btnCls = "border-slate-200 bg-white text-slate-700 hover:bg-slate-100";
              if (isDoubt) {
                btnCls = "border-amber-400 bg-amber-400 text-amber-950 font-bold";
              } else if (isAnswered) {
                btnCls = "border-emerald-500 bg-emerald-500 text-white font-bold";
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`flex h-9 items-center justify-center rounded-lg border text-xs transition ${btnCls} ${
                    isCurrent ? "ring-2 ring-indigo-600 ring-offset-1" : ""
                  }`}
                >
                  {q.orderNumber}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
