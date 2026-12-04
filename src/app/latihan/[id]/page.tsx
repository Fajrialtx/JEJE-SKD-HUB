"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  Loader2,
  Send,
  XCircle,
} from "lucide-react";
import type { QuestionOption } from "@/lib/constants";
import { QuestionVisual } from "@/components/QuestionVisual";

interface PracticeQuestion {
  id: string;
  orderNumber: number;
  category: string;
  subTopic: string | null;
  prompt: string;
  visualSvg?: string | null;
  imageUrl?: string | null;
  options: QuestionOption[];
  userAnswer: string | null;
  correctOption?: string;
  fastExplanation?: string;
  earnedScore?: number | null;
}

interface PracticeSessionData {
  id: string;
  dayScheduleId: number;
  daySchedule: { weekNumber: number; dayOfWeek: number; dayName: string };
  category: string;
  title: string;
  totalQuestions: number;
  status: string;
  score: number | null;
  maxScore: number | null;
  questions: PracticeQuestion[];
}

export default function PracticeSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [session, setSession] = useState<PracticeSessionData | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  async function loadSession() {
    setLoading(true);
    try {
      const res = await fetch(`/api/practice/${id}`);
      const data = await res.json();
      if (res.ok && data.session) {
        setSession(data.session);
        const initAnswers: Record<string, string> = {};
        for (const q of data.session.questions) {
          if (q.userAnswer) initAnswers[q.id] = q.userAnswer;
        }
        setAnswers(initAnswers);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function selectAnswer(questionId: string, label: string) {
    if (!session || session.status === "COMPLETED") return;
    setAnswers((prev) => ({ ...prev, [questionId]: label }));
    fetch(`/api/practice/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, userAnswer: label }),
    }).catch(() => {});
  }

  async function handleSubmit() {
    if (!session) return;
    const answeredCount = Object.keys(answers).length;
    if (
      answeredCount < session.totalQuestions &&
      !confirm(
        `Baru ${answeredCount} dari ${session.totalQuestions} soal yang dijawab. Tetap submit sekarang?`
      )
    ) {
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/practice/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (res.ok && data.session) {
        setSession(data.session);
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
        Memuat latihan soal...
      </div>
    );
  }

  if (!session) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-slate-600">Sesi latihan tidak ditemukan.</p>
        <Link href="/" className="mt-3 inline-block text-sm font-semibold text-indigo-600">
          ← Kembali ke Kanban
        </Link>
      </div>
    );
  }

  const isCompleted = session.status === "COMPLETED";
  const answeredCount = Object.keys(answers).length;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <Link
          href={`/hari/${session.daySchedule.dayOfWeek}?week=${session.daySchedule.weekNumber || 1}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-indigo-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Minggu {session.daySchedule.weekNumber || 1} — {session.daySchedule.dayName}
        </Link>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{session.title}</h1>
            <p className="text-xs text-slate-500">
              {isCompleted
                ? "Selesai dikerjakan — lihat kunci jawaban dan cara pengerjaan cepat di bawah."
                : `Terjawab ${answeredCount} dari ${session.totalQuestions} soal`}
            </p>
          </div>

          {isCompleted && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-2.5 text-center">
              <div className="text-[11px] font-semibold uppercase text-emerald-700">
                Skor Latihan
              </div>
              <div className="text-2xl font-extrabold text-emerald-900">
                {session.score} <span className="text-sm font-normal">/ {session.maxScore}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {session.questions.map((q) => {
          const userAns = answers[q.id] ?? q.userAnswer;
          const isCorrect = isCompleted && userAns === q.correctOption;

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
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                    {q.category}
                  </span>
                  {q.subTopic && (
                    <span className="text-xs text-slate-500">• {q.subTopic}</span>
                  )}
                </div>

                {isCompleted && (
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
                      <>Poin: +{q.earnedScore ?? 0}</>
                    ) : isCorrect ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Benar (+5)
                      </>
                    ) : (
                      <>
                        <XCircle className="h-3.5 w-3.5" /> Salah (0)
                      </>
                    )}
                  </span>
                )}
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
                const hasVisualOptions = q.options.some((o) => o.visualSvg || o.imageUrl);
                return (
                  <div
                    className={
                      hasVisualOptions
                        ? "mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-5"
                        : "mt-4 space-y-2"
                    }
                  >
                    {q.options.map((opt) => {
                      const selected = userAns === opt.label;
                      const isBest = isCompleted && opt.label === q.correctOption;

                      let cls = "border-slate-200 bg-white hover:border-indigo-300";
                      if (!isCompleted && selected) {
                        cls = "border-indigo-600 bg-indigo-50 ring-1 ring-indigo-600";
                      } else if (isCompleted) {
                        if (isBest) {
                          cls = "border-emerald-500 bg-emerald-50";
                        } else if (selected && !isBest) {
                          cls = "border-rose-400 bg-rose-50";
                        } else {
                          cls = "border-slate-200 bg-slate-50/50";
                        }
                      }

                      return (
                        <button
                          key={opt.label}
                          type="button"
                          disabled={isCompleted}
                          onClick={() => selectAnswer(q.id, opt.label)}
                          className={`flex w-full ${
                            hasVisualOptions
                              ? "flex-col items-stretch gap-1.5"
                              : "items-start justify-between gap-3"
                          } rounded-xl border p-3 text-left text-sm transition ${cls}`}
                        >
                          <div
                            className={`flex ${
                              hasVisualOptions ? "items-center justify-between" : "items-start gap-2.5"
                            }`}
                          >
                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-300 bg-white text-xs font-bold text-slate-700">
                              {opt.label}
                            </span>
                            {!hasVisualOptions && (
                              <span className="text-slate-800">{opt.text}</span>
                            )}
                            {hasVisualOptions && isCompleted && q.category === "TKP" && (
                              <span className="shrink-0 rounded bg-white px-2 py-0.5 text-xs font-bold text-slate-700 shadow-xs">
                                Poin {opt.score}
                              </span>
                            )}
                          </div>

                          {hasVisualOptions && (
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

                          {!hasVisualOptions && isCompleted && q.category === "TKP" && (
                            <span className="shrink-0 rounded bg-white px-2 py-0.5 text-xs font-bold text-slate-700 shadow-xs">
                              Poin {opt.score}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}

              {/* Fast Explanation Box (shown after submit) */}
              {isCompleted && q.fastExplanation && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-900">
                    <Lightbulb className="h-4 w-4 text-amber-600" />
                    Jawaban Benar ({q.correctOption}) & Cara Pengerjaan Cepat / Efektif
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

      {/* Submit Button */}
      {!isCompleted && (
        <div className="sticky bottom-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">
          <div className="text-xs text-slate-600">
            Terjawab <strong>{answeredCount}</strong> / {session.totalQuestions} soal
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Submit & Lihat Pembahasan Cepat
          </button>
        </div>
      )}
    </div>
  );
}
