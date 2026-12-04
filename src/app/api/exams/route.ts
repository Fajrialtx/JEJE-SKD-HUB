import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentWeekLabel, SKD_CONFIG, type QuestionOption } from "@/lib/constants";

interface IncomingExamQuestion {
  category: "TWK" | "TIU" | "TKP";
  subTopic?: string;
  prompt: string;
  visualSvg?: string | null;
  imageUrl?: string | null;
  options: QuestionOption[];
  correctOption: string;
  fastExplanation: string;
}

export async function GET() {
  try {
    const exams = await prisma.examSession.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        _count: { select: { questions: true } },
      },
    });

    return NextResponse.json({ exams });
  } catch (error) {
    console.error("GET /api/exams error:", error);
    return NextResponse.json({ error: "Gagal memuat riwayat ujian" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title, weekLabel, durationMinutes, questions } = body as {
      title?: string;
      weekLabel?: string;
      durationMinutes?: number;
      questions: IncomingExamQuestion[];
    };

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "Daftar questions (JSON) wajib diisi" },
        { status: 400 }
      );
    }

    const duration = Number(durationMinutes) || SKD_CONFIG.DURATION_MINUTES;
    const dateStr = new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date());

    const exam = await prisma.examSession.create({
      data: {
        title: title?.trim() || `Simulasi CAT SKD (${questions.length} Soal) - ${dateStr}`,
        weekLabel: weekLabel || getCurrentWeekLabel(),
        status: "READY",
        durationMinutes: duration,
        totalQuestions: questions.length,
        remainingSeconds: duration * 60,
        questions: {
          create: questions.map((q, idx) => ({
            orderNumber: idx + 1,
            category: q.category || "TWK",
            subTopic: q.subTopic || null,
            prompt: q.prompt,
            visualSvg: q.visualSvg || null,
            imageUrl: q.imageUrl || null,
            optionsJson: JSON.stringify(q.options),
            correctOption: q.correctOption.toUpperCase(),
            fastExplanation: q.fastExplanation,
          })),
        },
      },
      include: { _count: { select: { questions: true } } },
    });

    return NextResponse.json({ exam }, { status: 201 });
  } catch (error) {
    console.error("POST /api/exams error:", error);
    return NextResponse.json({ error: "Gagal membuat paket ujian SKD" }, { status: 500 });
  }
}
