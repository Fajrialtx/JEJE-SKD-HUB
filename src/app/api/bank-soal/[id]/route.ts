import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { deleteStoredFile } from "@/lib/storage";

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();
    const { extractedText, status, title } = body;

    const updated = await prisma.bankResource.update({
      where: { id },
      data: {
        ...(extractedText !== undefined ? { extractedText } : {}),
        ...(status !== undefined ? { status } : {}),
        ...(title !== undefined ? { title } : {}),
      },
    });

    return NextResponse.json({ resource: updated });
  } catch (error) {
    console.error("PATCH /api/bank-soal/[id] error:", error);
    return NextResponse.json({ error: "Gagal memperbarui catatan resource" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const resource = await prisma.bankResource.findUnique({ where: { id } });
    if (!resource) {
      return NextResponse.json({ error: "Resource tidak ditemukan" }, { status: 404 });
    }

    await deleteStoredFile(resource.filePath);
    await prisma.bankResource.delete({ where: { id } });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/bank-soal/[id] error:", error);
    return NextResponse.json({ error: "Gagal menghapus resource" }, { status: 500 });
  }
}
