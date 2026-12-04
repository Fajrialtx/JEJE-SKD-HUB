import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isWeekendToday, getTodayDayOfWeek } from "@/lib/constants";

export async function GET() {
  try {
    const [bankCount, materialCount, examCount, practiceCount] = await Promise.all([
      prisma.bankResource.count(),
      prisma.material.count(),
      prisma.examSession.count({ where: { status: "COMPLETED" } }),
      prisma.practiceSession.count({ where: { status: "COMPLETED" } }),
    ]);

    return NextResponse.json({
      mode: "LOCAL",
      todayDayOfWeek: getTodayDayOfWeek(),
      isWeekend: isWeekendToday(),
      stats: {
        bankCount,
        materialCount,
        examCount,
        practiceCount,
      },
    });
  } catch (error) {
    console.error("GET /api/status error:", error);
    return NextResponse.json({ error: "Gagal mengambil status sistem" }, { status: 500 });
  }
}
