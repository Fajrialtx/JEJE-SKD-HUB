import { NextResponse } from "next/server";
import { syncStorageFoldersToDb } from "@/lib/storage";

export async function POST() {
  try {
    const result = await syncStorageFoldersToDb();
    return NextResponse.json({
      message: `Sinkronisasi selesai: ${result.added} file baru ditambahkan dari ${result.totalScanned} file di folder storage/.`,
      ...result,
    });
  } catch (error) {
    console.error("POST /api/bank-soal/sync error:", error);
    return NextResponse.json({ error: "Gagal menyinkronkan folder storage" }, { status: 500 });
  }
}
