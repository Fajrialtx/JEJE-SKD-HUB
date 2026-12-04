import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function toTopicKey(category: string, title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${category.toLowerCase()}:${slug}`;
}

export async function GET() {
  try {
    const materials = await prisma.material.findMany({
      orderBy: [
        { daySchedule: { weekNumber: "asc" } },
        { daySchedule: { dayOfWeek: "asc" } },
        { order: "asc" },
      ],
      select: {
        id: true,
        category: true,
        topicKey: true,
        title: true,
        summary: true,
        isCompleted: true,
        createdAt: true,
        daySchedule: {
          select: { weekNumber: true, dayOfWeek: true, dayName: true },
        },
      },
    });

    return NextResponse.json({ materials });
  } catch (error) {
    console.error("GET /api/materials error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar materi" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { dayScheduleId, category, title, topicKey, summary, content } = body;

    if (!dayScheduleId || !title?.trim() || !content?.trim()) {
      return NextResponse.json(
        { error: "dayScheduleId, judul, dan isi materi wajib diisi" },
        { status: 400 }
      );
    }

    const cat = ["TWK", "TIU", "TKP"].includes(category) ? category : "TWK";
    const normalizedTopicKey = topicKey?.trim() || toTopicKey(cat, title.trim());

    const count = await prisma.material.count({ where: { dayScheduleId: Number(dayScheduleId) } });

    const material = await prisma.material.create({
      data: {
        dayScheduleId: Number(dayScheduleId),
        category: cat,
        topicKey: normalizedTopicKey,
        title: title.trim(),
        summary: summary?.trim() || null,
        content: content.trim(),
        order: count + 1,
      },
    });

    return NextResponse.json({ material }, { status: 201 });
  } catch (error) {
    console.error("POST /api/materials error:", error);
    return NextResponse.json({ error: "Gagal membuat materi" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, isCompleted, title, summary, content } = body;
    if (!id) {
      return NextResponse.json({ error: "id materi wajib diisi" }, { status: 400 });
    }

    const material = await prisma.material.update({
      where: { id },
      data: {
        ...(typeof isCompleted === "boolean" ? { isCompleted } : {}),
        ...(title !== undefined ? { title } : {}),
        ...(summary !== undefined ? { summary } : {}),
        ...(content !== undefined ? { content } : {}),
      },
    });

    return NextResponse.json({ material });
  } catch (error) {
    console.error("PATCH /api/materials error:", error);
    return NextResponse.json({ error: "Gagal memperbarui materi" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "id materi wajib diisi" }, { status: 400 });
    }

    await prisma.material.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/materials error:", error);
    return NextResponse.json({ error: "Gagal menghapus materi" }, { status: 500 });
  }
}
