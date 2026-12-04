import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { SKD_CONFIG, type QuestionOption } from "@/lib/constants";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const exam = await prisma.examSession.findUnique({
      where: { id },
      include: {
        questions: { orderBy: { orderNumber: "asc" } },
      },
    });

    if (!exam) {
      return NextResponse.json({ error: "Sesi ujian tidak ditemukan" }, { status: 404 });
    }

    const isCompleted = exam.status === "COMPLETED";

    return NextResponse.json({
      exam: {
        ...exam,
        questions: exam.questions.map((q) => ({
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
        })),
      },
    });
  } catch (error) {
    console.error("GET /api/exams/[id] error:", error);
    return NextResponse.json({ error: "Gagal memuat detail ujian" }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const { action, questionId, userAnswer, isDoubtful, remainingSeconds } = body;

    const exam = await prisma.examSession.findUnique({ where: { id } });
    if (!exam) {
      return NextResponse.json({ error: "Ujian tidak ditemukan" }, { status: 404 });
    }
    if (exam.status === "COMPLETED") {
      return NextResponse.json({ error: "Ujian sudah selesai" }, { status: 400 });
    }

    if (action === "start" && exam.status === "READY") {
      const updated = await prisma.examSession.update({
        where: { id },
        data: { status: "IN_PROGRESS", startedAt: new Date() },
      });
      return NextResponse.json({ exam: updated });
    }

    if (questionId) {
      await prisma.question.update({
        where: { id: questionId },
        data: {
          ...(userAnswer !== undefined ? { userAnswer } : {}),
          ...(typeof isDoubtful === "boolean" ? { isDoubtful } : {}),
        },
      });
    }

    if (typeof remainingSeconds === "number") {
      await prisma.examSession.update({
        where: { id },
        data: { remainingSeconds: Math.max(0, Math.floor(remainingSeconds)) },
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("PATCH /api/exams/[id] error:", error);
    return NextResponse.json({ error: "Gagal menyimpan progres ujian" }, { status: 500 });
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
    const remainingSeconds =
      typeof body.remainingSeconds === "number" ? Math.max(0, body.remainingSeconds) : 0;

    const exam = await prisma.examSession.findUnique({
      where: { id },
      include: { questions: { orderBy: { orderNumber: "asc" } } },
    });

    if (!exam) {
      return NextResponse.json({ error: "Ujian tidak ditemukan" }, { status: 404 });
    }

    let twkScore = 0;
    let tiuScore = 0;
    let tkpScore = 0;
    let twkCount = 0;
    let tiuCount = 0;
    let tkpCount = 0;

    for (const q of exam.questions) {
      const answer = answersMap[q.id] ?? q.userAnswer ?? null;
      const options = JSON.parse(q.optionsJson) as QuestionOption[];
      const selected = options.find((o) => o.label === answer);
      const earned = selected ? selected.score : 0;

      if (q.category === "TWK") {
        twkScore += earned;
        twkCount++;
      } else if (q.category === "TIU") {
        tiuScore += earned;
        tiuCount++;
      } else if (q.category === "TKP") {
        tkpScore += earned;
        tkpCount++;
      }

      await prisma.question.update({
        where: { id: q.id },
        data: { userAnswer: answer, earnedScore: earned },
      });
    }

    const totalScore = twkScore + tiuScore + tkpScore;

    // Passing grade: official BKN (65, 80, 166) for full 110 exam, or proportional for mini tryout
    const twkPg =
      twkCount === SKD_CONFIG.BREAKDOWN.TWK.count
        ? SKD_CONFIG.BREAKDOWN.TWK.passingGrade
        : Math.round((twkCount / SKD_CONFIG.BREAKDOWN.TWK.count) * SKD_CONFIG.BREAKDOWN.TWK.passingGrade);
    const tiuPg =
      tiuCount === SKD_CONFIG.BREAKDOWN.TIU.count
        ? SKD_CONFIG.BREAKDOWN.TIU.passingGrade
        : Math.round((tiuCount / SKD_CONFIG.BREAKDOWN.TIU.count) * SKD_CONFIG.BREAKDOWN.TIU.passingGrade);
    const tkpPg =
      tkpCount === SKD_CONFIG.BREAKDOWN.TKP.count
        ? SKD_CONFIG.BREAKDOWN.TKP.passingGrade
        : Math.round((tkpCount / SKD_CONFIG.BREAKDOWN.TKP.count) * SKD_CONFIG.BREAKDOWN.TKP.passingGrade);

    const passedTwk = twkScore >= twkPg;
    const passedTiu = tiuScore >= tiuPg;
    const passedTkp = tkpScore >= tkpPg;
    const passedAll = passedTwk && passedTiu && passedTkp;

    const updated = await prisma.examSession.update({
      where: { id },
      data: {
        status: "COMPLETED",
        twkScore,
        tiuScore,
        tkpScore,
        totalScore,
        passedTwk,
        passedTiu,
        passedTkp,
        passedAll,
        remainingSeconds,
        completedAt: new Date(),
      },
      include: {
        questions: { orderBy: { orderNumber: "asc" } },
      },
    });

    return NextResponse.json({
      exam: {
        ...updated,
        questions: updated.questions.map((q) => ({
          ...q,
          options: JSON.parse(q.optionsJson) as QuestionOption[],
        })),
      },
    });
  } catch (error) {
    console.error("POST /api/exams/[id] submit error:", error);
    return NextResponse.json({ error: "Gagal menyelesaikan ujian" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await prisma.examSession.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/exams/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus sesi ujian" }, { status: 500 });
  }
}
