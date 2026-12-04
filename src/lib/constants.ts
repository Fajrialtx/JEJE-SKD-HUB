export const SKD_CONFIG = {
  DURATION_MINUTES: 100,
  TOTAL_QUESTIONS: 110,
  BREAKDOWN: {
    TWK: { count: 30, passingGrade: 65, maxScore: 150, label: "Tes Wawasan Kebangsaan" },
    TIU: { count: 35, passingGrade: 80, maxScore: 175, label: "Tes Intelegensi Umum" },
    TKP: { count: 45, passingGrade: 166, maxScore: 225, label: "Tes Karakteristik Pribadi" },
  },
  TOTAL_MAX_SCORE: 550,
} as const;

export type SkdCategory = "TWK" | "TIU" | "TKP";

export interface QuestionOption {
  label: "A" | "B" | "C" | "D" | "E";
  text: string;
  score: number;
  visualSvg?: string | null;
  imageUrl?: string | null;
}

export const CATEGORY_STYLES: Record<
  string,
  { badge: string; border: string; accent: string; bgSoft: string }
> = {
  TWK: {
    badge: "bg-rose-100 text-rose-700 border-rose-200",
    border: "border-t-rose-500",
    accent: "text-rose-600",
    bgSoft: "bg-rose-50/70",
  },
  TIU: {
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    border: "border-t-blue-500",
    accent: "text-blue-600",
    bgSoft: "bg-blue-50/70",
  },
  TKP: {
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    border: "border-t-emerald-500",
    accent: "text-emerald-600",
    bgSoft: "bg-emerald-50/70",
  },
  CAMPURAN: {
    badge: "bg-violet-100 text-violet-700 border-violet-200",
    border: "border-t-violet-500",
    accent: "text-violet-600",
    bgSoft: "bg-violet-50/70",
  },
  UJIAN: {
    badge: "bg-amber-100 text-amber-800 border-amber-300",
    border: "border-t-amber-500",
    accent: "text-amber-600",
    bgSoft: "bg-amber-50/70",
  },
  UMUM: {
    badge: "bg-slate-100 text-slate-700 border-slate-200",
    border: "border-t-slate-400",
    accent: "text-slate-600",
    bgSoft: "bg-slate-50",
  },
};

export function getTodayDayOfWeek(): number {
  const jsDay = new Date().getDay(); // 0=Sun, 1=Mon...6=Sat
  return jsDay === 0 ? 7 : jsDay;
}

export function isWeekendToday(): boolean {
  const d = getTodayDayOfWeek();
  return d === 6 || d === 7;
}

export function getCurrentWeekLabel(date = new Date()): string {
  const temp = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = temp.getUTCDay() || 7;
  temp.setUTCDate(temp.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(temp.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((temp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${temp.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function formatDateId(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
