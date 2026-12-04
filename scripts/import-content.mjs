import fs from "node:fs/promises";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function normalizeTopicKey(category, title) {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${category.toLowerCase()}:${slug}`;
}

/**
 * Helper CLI untuk memasukkan materi, latihan soal harian, atau paket ujian SKD
 * dari file JSON ke SQLite secara langsung (mendukung multi-minggu & deteksi duplikat topik).
 *
 * Penggunaan:
 *   node scripts/import-content.mjs material path/to/materi.json
 *   node scripts/import-content.mjs practice path/to/latihan.json
 *   node scripts/import-content.mjs exam path/to/ujian-skd.json
 */
async function main() {
  const [, , type, filePath] = process.argv;
  if (!type || !filePath) {
    console.error("Usage: node scripts/import-content.mjs <material|practice|exam> <file.json>");
    process.exit(1);
  }

  const raw = await fs.readFile(filePath, "utf-8");
  const data = JSON.parse(raw);

  if (type === "material") {
    const items = Array.isArray(data) ? data : [data];
    let created = 0;
    let skipped = 0;

    for (const item of items) {
      const weekNumber = Number(item.weekNumber || 1);
      const dayOfWeek = Number(item.dayOfWeek);
      const schedule = await prisma.daySchedule.findUnique({
        where: { weekNumber_dayOfWeek: { weekNumber, dayOfWeek } },
      });
      if (!schedule) {
        throw new Error(`Jadwal Minggu ${weekNumber} Hari ${dayOfWeek} tidak ditemukan`);
      }

      const category = item.category || schedule.category;
      const topicKey = item.topicKey || normalizeTopicKey(category, item.title);

      // Cek memori topik agar tidak membuat materi duplikat
      const existing = await prisma.material.findFirst({
        where: { topicKey },
        include: { daySchedule: true },
      });
      if (existing) {
        console.warn(
          `[SKIP DUPLIKAT] Topik "${topicKey}" sudah ada di Minggu ${existing.daySchedule.weekNumber} (${existing.daySchedule.dayName}): "${existing.title}"`
        );
        skipped++;
        continue;
      }

      const count = await prisma.material.count({ where: { dayScheduleId: schedule.id } });
      await prisma.material.create({
        data: {
          dayScheduleId: schedule.id,
          category,
          topicKey,
          title: item.title,
          summary: item.summary || null,
          content: item.content,
          order: count + 1,
        },
      });
      created++;
    }
    console.log(`Selesai import materi: ${created} ditambahkan, ${skipped} dilewati (duplikat).`);
  } else if (type === "practice") {
    const items = Array.isArray(data) ? data : [data];
    for (const item of items) {
      const weekNumber = Number(item.weekNumber || 1);
      const dayOfWeek = Number(item.dayOfWeek);
      const schedule = await prisma.daySchedule.findUnique({
        where: { weekNumber_dayOfWeek: { weekNumber, dayOfWeek } },
      });
      if (!schedule) {
        throw new Error(`Jadwal Minggu ${weekNumber} Hari ${dayOfWeek} tidak ditemukan`);
      }

      const session = await prisma.practiceSession.create({
        data: {
          dayScheduleId: schedule.id,
          category: item.category || schedule.category,
          title:
            item.title ||
            `Latihan M${weekNumber} ${schedule.dayName} (${item.questions.length} Soal)`,
          totalQuestions: item.questions.length,
          maxScore: item.questions.length * 5,
          status: "IN_PROGRESS",
          questions: {
            create: item.questions.map((q, idx) => ({
              orderNumber: idx + 1,
              category: q.category || item.category || schedule.category,
              subTopic: q.subTopic || null,
              prompt: q.prompt,
              visualSvg: q.visualSvg || null,
              imageUrl: q.imageUrl || null,
              optionsJson: JSON.stringify(q.options),
              correctOption: q.correctOption.toUpperCase(),
              fastExplanation: q.fastExplanation,
            })),
          },
        },
      });
      console.log(`Berhasil import latihan "${session.title}" (ID: ${session.id}).`);
    }
  } else if (type === "exam") {
    const duration = Number(data.durationMinutes) || 100;
    const exam = await prisma.examSession.create({
      data: {
        title: data.title || `Simulasi CAT SKD (${data.questions.length} Soal)`,
        weekLabel: data.weekLabel || "Mingguan",
        status: "READY",
        durationMinutes: duration,
        totalQuestions: data.questions.length,
        remainingSeconds: duration * 60,
        questions: {
          create: data.questions.map((q, idx) => ({
            orderNumber: idx + 1,
            category: q.category,
            subTopic: q.subTopic || null,
            prompt: q.prompt,
            visualSvg: q.visualSvg || null,
            imageUrl: q.imageUrl || null,
            optionsJson: JSON.stringify(q.options),
            correctOption: q.correctOption.toUpperCase(),
            fastExplanation: q.fastExplanation,
          })),
        },
      },
    });
    console.log(
      `Berhasil import ujian "${exam.title}" dengan ${data.questions.length} soal (ID: ${exam.id}).`
    );
  } else {
    throw new Error(`Tipe tidak dikenal: ${type}. Gunakan material, practice, atau exam.`);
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
