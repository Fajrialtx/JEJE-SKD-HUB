import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { QuestionOption } from "@/lib/constants";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const session = await prisma.practiceSession.findUnique({
      where: { id },
      include: {
        daySchedule: true,
        questions: { orderBy: { orderNumber: "asc" } },
      },
    });

    if (!session) {
      return NextResponse.json({ error: "Sesi latihan tidak ditemukan" }, { status: 404 });
    }

    const isCompleted = session.status === "COMPLETED";
    const questions = session.questions.map((q) => ({
      id: q.id,
      orderNumber: q.orderNumber,
      category: q.category,
      subTopic: q.subTopic,
      prompt: q.prompt,
      visualSvg: q.visualSvg,
      imageUrl: q.imageUrl,
      options: JSON.parse(q.optionsJson) as QuestionOption[],
      userAnswer: q.userAnswer,
      isDoubtful: q.isDoubtful,
      ...(isCompleted
        ? {
            correctOption: q.correctOption,
            fastExplanation: q.fastExplanation,
            earnedScore: q.earnedScore,
          }
        : {}),
    }));

    return NextResponse.json({
      session: {
        ...session,
        questions,
      },
    });
  } catch (error) {
    console.error("GET /api/practice/[id] error:", error);
    return NextResponse.json({ error: "Gagal memuat sesi latihan" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const { questionId, userAnswer } = body;

    const session = await prisma.practiceSession.findUnique({ where: { id } });
    if (!session || session.status === "COMPLETED") {
      return NextResponse.json({ error: "Sesi latihan sudah selesai atau tidak ditemukan" }, { status: 400 });
    }

    await prisma.question.update({
      where: { id: questionId },
      data: { userAnswer },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/practice/[id] error:", error);
    return NextResponse.json({ error: "Gagal menyimpan jawaban" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json().catch(() => ({}));
    const answersMap = (body.answers || {}) as Record<string, string>;

    const session = await prisma.practiceSession.findUnique({
      where: { id },
      include: { questions: { orderBy: { orderNumber: "asc" } } },
    });

    if (!session) {
      return NextResponse.json({ error: "Sesi latihan tidak ditemukan" }, { status: 404 });
    }

    let totalScore = 0;

    for (const q of session.questions) {
      const answer = answersMap[q.id] ?? q.userAnswer ?? null;
      const options = JSON.parse(q.optionsJson) as QuestionOption[];
      const selected = options.find((o) => o.label === answer);
      const earned = selected ? selected.score : 0;
      totalScore += earned;

      await prisma.question.update({
        where: { id: q.id },
        data: {
          userAnswer: answer,
          earnedScore: earned,
        },
      });
    }

    const updated = await prisma.practiceSession.update({
      where: { id },
      data: {
        status: "COMPLETED",
        score: totalScore,
        maxScore: session.questions.length * 5,
        completedAt: new Date(),
      },
      include: {
        daySchedule: true,
        questions: { orderBy: { orderNumber: "asc" } },
      },
    });

    return NextResponse.json({
      session: {
        ...updated,
        questions: updated.questions.map((q) => ({
          ...q,
          options: JSON.parse(q.optionsJson) as QuestionOption[],
        })),
      },
    });
  } catch (error) {
    console.error("POST /api/practice/[id] submit error:", error);
    return NextResponse.json({ error: "Gagal submit latihan soal" }, { status: 500 });
  }
}
