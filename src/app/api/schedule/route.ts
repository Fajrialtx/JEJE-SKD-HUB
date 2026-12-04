import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const weekParam = Number(searchParams.get("week") || "1");
    const weekNumber = Number.isNaN(weekParam) || weekParam < 1 ? 1 : weekParam;

    const allDays = await prisma.daySchedule.findMany({
      orderBy: [{ weekNumber: "asc" }, { dayOfWeek: "asc" }],
      select: {
        weekNumber: true,
        _count: {
          select: { materials: true, practiceSessions: true },
        },
      },
    });

    const weekMap = new Map<number, { weekNumber: number; materialCount: number; practiceCount: number }>();
    for (const d of allDays) {
      const existing = weekMap.get(d.weekNumber) || {
        weekNumber: d.weekNumber,
        materialCount: 0,
        practiceCount: 0,
      };
      existing.materialCount += d._count.materials;
      existing.practiceCount += d._count.practiceSessions;
      weekMap.set(d.weekNumber, existing);
    }

    const weeks = Array.from(weekMap.values()).sort((a, b) => a.weekNumber - b.weekNumber);

    const schedules = await prisma.daySchedule.findMany({
      where: { weekNumber },
      orderBy: { dayOfWeek: "asc" },
      include: {
        materials: {
          orderBy: { order: "asc" },
          select: {
            id: true,
            title: true,
            topicKey: true,
            category: true,
            summary: true,
            isCompleted: true,
          },
        },
        practiceSessions: {
          orderBy: { createdAt: "desc" },
          take: 5,
          select: {
            id: true,
            title: true,
            category: true,
            totalQuestions: true,
            status: true,
            score: true,
            maxScore: true,
            completedAt: true,
            createdAt: true,
          },
        },
      },
    });

    return NextResponse.json({
      currentWeek: weekNumber,
      weeks,
      schedules,
    });
  } catch (error) {
    console.error("GET /api/schedule error:", error);
    return NextResponse.json({ error: "Gagal memuat jadwal harian" }, { status: 500 });
  }
}

export async function POST() {
  try {
    const latest = await prisma.daySchedule.findFirst({
      orderBy: { weekNumber: "desc" },
      select: { weekNumber: true },
    });
    const nextWeek = (latest?.weekNumber || 0) + 1;

    const template = [
      { dayOfWeek: 1, dayName: "Senin", category: "TWK", isExamDay: false, title: `TWK Minggu ${nextWeek}`, description: "Materi & latihan soal TWK lanjutan." },
      { dayOfWeek: 2, dayName: "Selasa", category: "TIU", isExamDay: false, title: `TIU Minggu ${nextWeek}`, description: "Materi & latihan soal TIU lanjutan." },
      { dayOfWeek: 3, dayName: "Rabu", category: "TKP", isExamDay: false, title: `TKP Minggu ${nextWeek}`, description: "Materi & latihan soal TKP lanjutan." },
      { dayOfWeek: 4, dayName: "Kamis", category: "TWK", isExamDay: false, title: `Pendalaman TWK Minggu ${nextWeek}`, description: "Studi kasus HOTS TWK." },
      { dayOfWeek: 5, dayName: "Jumat", category: "TIU", isExamDay: false, title: `Pendalaman TIU Minggu ${nextWeek}`, description: "Trik cepat numerik & analitis." },
      { dayOfWeek: 6, dayName: "Sabtu", category: "UJIAN", isExamDay: true, title: `Ujian Mingguan CAT SKD #${nextWeek}`, description: "Simulasi 110 soal (100 menit)." },
      { dayOfWeek: 7, dayName: "Minggu", category: "UJIAN", isExamDay: true, title: `Evaluasi Minggu ${nextWeek}`, description: "Review pembahasan & history nilai." },
    ];

    await prisma.daySchedule.createMany({
      data: template.map((d) => ({ weekNumber: nextWeek, ...d })),
    });

    return NextResponse.json({ weekNumber: nextWeek }, { status: 201 });
  } catch (error) {
    console.error("POST /api/schedule error:", error);
    return NextResponse.json({ error: "Gagal menambah minggu baru" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, weekNumber = 1, dayOfWeek, category, title, description } = body;

    if (!id && !dayOfWeek) {
      return NextResponse.json({ error: "id atau dayOfWeek wajib diisi" }, { status: 400 });
    }

    const updated = id
      ? await prisma.daySchedule.update({
          where: { id: Number(id) },
          data: {
            ...(category ? { category } : {}),
            ...(title ? { title } : {}),
            ...(description !== undefined ? { description } : {}),
          },
        })
      : await prisma.daySchedule.update({
          where: {
            weekNumber_dayOfWeek: {
              weekNumber: Number(weekNumber),
              dayOfWeek: Number(dayOfWeek),
            },
          },
          data: {
            ...(category ? { category } : {}),
            ...(title ? { title } : {}),
            ...(description !== undefined ? { description } : {}),
          },
        });

    return NextResponse.json({ schedule: updated });
  } catch (error) {
    console.error("PATCH /api/schedule error:", error);
    return NextResponse.json({ error: "Gagal mengubah jadwal" }, { status: 500 });
  }
}
