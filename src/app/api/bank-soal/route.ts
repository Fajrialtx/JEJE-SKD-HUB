import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { saveUploadedFile } from "@/lib/storage";

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "text/plain",
  "text/markdown",
]);

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const resourceType = searchParams.get("resourceType");

    const resources = await prisma.bankResource.findMany({
      where: {
        ...(category && category !== "ALL" ? { category } : {}),
        ...(resourceType && resourceType !== "ALL" ? { resourceType } : {}),
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ resources });
  } catch (error) {
    console.error("GET /api/bank-soal error:", error);
    return NextResponse.json({ error: "Gagal memuat daftar bank soal" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const titleInput = (formData.get("title") as string | null)?.trim();
    const category = ((formData.get("category") as string | null) || "TWK").toUpperCase();
    const resourceType = ((formData.get("resourceType") as string | null) || "BANK_SOAL").toUpperCase();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File wajib diunggah" }, { status: 400 });
    }

    const mimeType = file.type || "application/octet-stream";
    if (!ALLOWED_MIME.has(mimeType)) {
      return NextResponse.json(
        { error: "Format file tidak didukung. Gunakan PDF, PNG, JPG, WEBP, atau TXT." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const validCategory = (["TWK", "TIU", "TKP", "UMUM"].includes(category)
      ? category
      : "TWK") as "TWK" | "TIU" | "TKP" | "UMUM";
    const validType = (resourceType === "MATERI" ? "MATERI" : "BANK_SOAL") as
      | "BANK_SOAL"
      | "MATERI";

    const saved = await saveUploadedFile({
      buffer,
      originalName: file.name,
      resourceType: validType,
      category: validCategory,
    });

    const title = titleInput || file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " ");

    const resource = await prisma.bankResource.create({
      data: {
        title,
        fileName: saved.fileName,
        filePath: saved.relativePath,
        mimeType,
        fileSize: saved.fileSize,
        resourceType: validType,
        category: validCategory,
        status: "READY",
      },
    });

    return NextResponse.json({ resource }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bank-soal error:", error);
    const msg = error instanceof Error ? error.message : "Gagal mengunggah file";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
