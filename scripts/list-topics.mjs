import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

/**
 * Menampilkan seluruh memori topik materi yang sudah pernah di-generate
 * di semua minggu agar generate berikutnya tidak pernah mengulang topik yang sama.
 */
async function main() {
  const materials = await prisma.material.findMany({
    orderBy: [
      { daySchedule: { weekNumber: "asc" } },
      { daySchedule: { dayOfWeek: "asc" } },
      { order: "asc" },
    ],
    include: {
      daySchedule: {
        select: { weekNumber: true, dayOfWeek: true, dayName: true },
      },
    },
  });

  if (materials.length === 0) {
    console.log("Belum ada materi yang pernah di-generate (memori topik masih kosong).");
    return;
  }

  console.log(`=== MEMORI TOPIK MATERI TERSIMPAN (${materials.length} materi) ===`);
  for (const m of materials) {
    console.log(
      `- [Minggu ${m.daySchedule.weekNumber} | ${m.daySchedule.dayName} | ${m.category}] ${m.title} (key: ${m.topicKey || "-"})`
    );
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
