import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ dayOfWeek: string }> }
) {
  try {
    const { dayOfWeek } = await context.params;
    const { searchParams } = new URL(req.url);
    const dayNum = Number(dayOfWeek);
    const weekNum = Number(searchParams.get("week") || "1");

    if (Number.isNaN(dayNum) || dayNum < 1 || dayNum > 7) {
      return NextResponse.json({ error: "Hari tidak valid (1-7)" }, { status: 400 });
    }

    const schedule = await prisma.daySchedule.findUnique({
      where: {
        weekNumber_dayOfWeek: {
          weekNumber: Number.isNaN(weekNum) || weekNum < 1 ? 1 : weekNum,
          dayOfWeek: dayNum,
        },
      },
      include: {
        materials: {
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        },
        practiceSessions: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!schedule) {
      return NextResponse.json({ error: "Jadwal hari tidak ditemukan" }, { status: 404 });
    }

    return NextResponse.json({ schedule });
  } catch (error) {
    console.error("GET /api/schedule/[dayOfWeek] error:", error);
    return NextResponse.json({ error: "Gagal memuat detail hari" }, { status: 500 });
  }
}
