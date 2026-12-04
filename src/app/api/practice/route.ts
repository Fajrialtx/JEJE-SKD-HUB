import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { QuestionOption } from "@/lib/constants";

interface IncomingQuestion {
  category?: string;
  subTopic?: string;
  prompt: string;
  visualSvg?: string | null;
  imageUrl?: string | null;
  options: QuestionOption[];
  correctOption: string;
  fastExplanation: string;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { dayScheduleId, title, category, questions } = body as {
      dayScheduleId: number;
      title?: string;
      category?: string;
      questions: IncomingQuestion[];
    };

    if (!dayScheduleId || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "dayScheduleId dan daftar questions wajib diisi" },
        { status: 400 }
      );
    }

    const schedule = await prisma.daySchedule.findUnique({
      where: { id: Number(dayScheduleId) },
    });
    if (!schedule) {
      return NextResponse.json({ error: "Jadwal hari tidak ditemukan" }, { status: 404 });
    }

    const cat = category || schedule.category || "TWK";
    const session = await prisma.practiceSession.create({
      data: {
        dayScheduleId: schedule.id,
        category: cat,
        title: title?.trim() || `Latihan ${schedule.dayName} (${cat}) - ${questions.length} Soal`,
        totalQuestions: questions.length,
        maxScore: questions.length * 5,
        status: "IN_PROGRESS",
        questions: {
          create: questions.map((q, idx) => ({
            orderNumber: idx + 1,
            category: q.category || cat,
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
      include: { questions: { orderBy: { orderNumber: "asc" } } },
    });

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    console.error("POST /api/practice error:", error);
    return NextResponse.json({ error: "Gagal membuat sesi latihan soal" }, { status: 500 });
  }
}
