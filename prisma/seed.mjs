import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const WEEK_THEMES = [
  {
    weekNumber: 1,
    days: [
      { dayOfWeek: 1, dayName: "Senin", category: "TWK", isExamDay: false, title: "TWK: Pilar Negara & Pancasila", description: "Bedah pola soal pengamalan Pancasila & Bhinneka Tunggal Ika." },
      { dayOfWeek: 2, dayName: "Selasa", category: "TIU", isExamDay: false, title: "TIU: Verbal & Analogi", description: "Hubungan kata, silogisme dasar, dan penalaran logis cepat." },
      { dayOfWeek: 3, dayName: "Rabu", category: "TKP", isExamDay: false, title: "TKP: Pelayanan Publik", description: "Pola opsi poin 5 untuk kasus pelayanan masyarakat." },
      { dayOfWeek: 4, dayName: "Kamis", category: "TWK", isExamDay: false, title: "TWK: Nasionalisme", description: "Studi kasus semangat kebangsaan & sejarah pergerakan." },
      { dayOfWeek: 5, dayName: "Jumat", category: "TIU", isExamDay: false, title: "TIU: Deret & Berhitung Cepat", description: "Pola deret angka/huruf dan trik aritmatika tanpa coretan panjang." },
      { dayOfWeek: 6, dayName: "Sabtu", category: "UJIAN", isExamDay: true, title: "Ujian Mingguan CAT SKD #1", description: "Simulasi 110 soal (30 TWK, 35 TIU, 45 TKP) dalam 100 menit." },
      { dayOfWeek: 7, dayName: "Minggu", category: "UJIAN", isExamDay: true, title: "Ujian & Evaluasi Minggu 1", description: "Kerjakan simulasi CAT SKD atau review pembahasan minggu 1." },
    ],
  },
  {
    weekNumber: 2,
    days: [
      { dayOfWeek: 1, dayName: "Senin", category: "TWK", isExamDay: false, title: "TWK: UUD 1945 & Lembaga Negara", description: "Pasal krusial, amandemen, dan wewenang lembaga negara." },
      { dayOfWeek: 2, dayName: "Selasa", category: "TIU", isExamDay: false, title: "TIU: Silogisme Lanjutan", description: "Modus ponens/tollens, ekuivalensi, dan penarikan kesimpulan HOTS." },
      { dayOfWeek: 3, dayName: "Rabu", category: "TKP", isExamDay: false, title: "TKP: Jejaring Kerja", description: "Kolaborasi tim, sinergi lintas divisi, dan komunikasi efektif." },
      { dayOfWeek: 4, dayName: "Kamis", category: "TWK", isExamDay: false, title: "TWK: Integritas & Anti-Korupsi", description: "Kode etik ASN, gratifikasi, dan konflik kepentingan." },
      { dayOfWeek: 5, dayName: "Jumat", category: "TIU", isExamDay: false, title: "TIU: Perbandingan Kuantitatif", description: "Perbandingan senilai/berbalik nilai, rasio, dan hubungan X vs Y." },
      { dayOfWeek: 6, dayName: "Sabtu", category: "UJIAN", isExamDay: true, title: "Ujian Mingguan CAT SKD #2", description: "Simulasi 110 soal (30 TWK, 35 TIU, 45 TKP) dalam 100 menit." },
      { dayOfWeek: 7, dayName: "Minggu", category: "UJIAN", isExamDay: true, title: "Ujian & Evaluasi Minggu 2", description: "Kerjakan simulasi CAT SKD atau review pembahasan minggu 2." },
    ],
  },
  {
    weekNumber: 3,
    days: [
      { dayOfWeek: 1, dayName: "Senin", category: "TWK", isExamDay: false, title: "TWK: Bela Negara & NKRI", description: "Ancaman militer/non-militer, wawasan nusantara, dan peran ASN." },
      { dayOfWeek: 2, dayName: "Selasa", category: "TIU", isExamDay: false, title: "TIU: Penalaran Analitis", description: "Urutan posisi, jadwal duduk, dan tabel eliminasi cepat." },
      { dayOfWeek: 3, dayName: "Rabu", category: "TKP", isExamDay: false, title: "TKP: Sosial Budaya", description: "Adaptasi keberagaman, toleransi, dan kearifan lokal." },
      { dayOfWeek: 4, dayName: "Kamis", category: "TWK", isExamDay: false, title: "TWK: Bahasa Indonesia Efektif", description: "Kalimat efektif, ide pokok, EYD, dan penalaran paragraf." },
      { dayOfWeek: 5, dayName: "Jumat", category: "TIU", isExamDay: false, title: "TIU: Soal Cerita Aritmatika", description: "Kecepatan-waktu-jarak, untung-rugi, diskon, dan peluang." },
      { dayOfWeek: 6, dayName: "Sabtu", category: "UJIAN", isExamDay: true, title: "Ujian Mingguan CAT SKD #3", description: "Simulasi 110 soal (30 TWK, 35 TIU, 45 TKP) dalam 100 menit." },
      { dayOfWeek: 7, dayName: "Minggu", category: "UJIAN", isExamDay: true, title: "Ujian & Evaluasi Minggu 3", description: "Kerjakan simulasi CAT SKD atau review pembahasan minggu 3." },
    ],
  },
  {
    weekNumber: 4,
    days: [
      { dayOfWeek: 1, dayName: "Senin", category: "TWK", isExamDay: false, title: "TWK: Tata Pemerintahan & Otonomi", description: "Asas pemerintahan, desentralisasi, dan pelayanan hukum." },
      { dayOfWeek: 2, dayName: "Selasa", category: "TIU", isExamDay: false, title: "TIU: Figural & Pola Visual", description: "Rotasi, pencerminan, ketidaksamaan, dan serial gambar." },
      { dayOfWeek: 3, dayName: "Rabu", category: "TKP", isExamDay: false, title: "TKP: Teknologi Informasi (TIK)", description: "Transformasi digital, keamanan data, dan adaptasi sistem kerja." },
      { dayOfWeek: 4, dayName: "Kamis", category: "TWK", isExamDay: false, title: "TWK: Studi Kasus HOTS Pilar Negara", description: "Penerapan nilai konstitusi pada dilema kebijakan modern." },
      { dayOfWeek: 5, dayName: "Jumat", category: "TIU", isExamDay: false, title: "TIU: Aljabar, Pecahan & Persentase", description: "Trik penyederhanaan pecahan, akar, dan persen cepat." },
      { dayOfWeek: 6, dayName: "Sabtu", category: "UJIAN", isExamDay: true, title: "Ujian Mingguan CAT SKD #4", description: "Simulasi 110 soal (30 TWK, 35 TIU, 45 TKP) dalam 100 menit." },
      { dayOfWeek: 7, dayName: "Minggu", category: "UJIAN", isExamDay: true, title: "Ujian & Evaluasi Minggu 4", description: "Kerjakan simulasi CAT SKD atau review pembahasan minggu 4." },
    ],
  },
  {
    weekNumber: 5,
    days: [
      { dayOfWeek: 1, dayName: "Senin", category: "TWK", isExamDay: false, title: "TWK: Sejarah & Geopolitik Indonesia", description: "Peristiwa kunci kemerdekaan, diplomasi, dan peran global RI." },
      { dayOfWeek: 2, dayName: "Selasa", category: "TIU", isExamDay: false, title: "TIU: Statistika & Interpretasi Tabel", description: "Rata-rata gabungan, median, dan membaca grafik cepat." },
      { dayOfWeek: 3, dayName: "Rabu", category: "TKP", isExamDay: false, title: "TKP: Profesionalisme", description: "Skala prioritas, bekerja di bawah tekanan, dan integritas tugas." },
      { dayOfWeek: 4, dayName: "Kamis", category: "TWK", isExamDay: false, title: "TWK: Analisis Wacana & Kebijakan", description: "Menyaring inti paragraf panjang dan menyingkirkan distraktor." },
      { dayOfWeek: 5, dayName: "Jumat", category: "TIU", isExamDay: false, title: "TIU: Campuran Kecepatan & Akurasi", description: "Latihan target < 45 detik per soal untuk semua sub-topik TIU." },
      { dayOfWeek: 6, dayName: "Sabtu", category: "UJIAN", isExamDay: true, title: "Ujian Mingguan CAT SKD #5", description: "Simulasi 110 soal (30 TWK, 35 TIU, 45 TKP) dalam 100 menit." },
      { dayOfWeek: 7, dayName: "Minggu", category: "UJIAN", isExamDay: true, title: "Ujian & Evaluasi Minggu 5", description: "Kerjakan simulasi CAT SKD atau review pembahasan minggu 5." },
    ],
  },
  {
    weekNumber: 6,
    days: [
      { dayOfWeek: 1, dayName: "Senin", category: "TWK", isExamDay: false, title: "TWK: Final Review & Soal Jebakan", description: "Rangkuman pola soal tersulit dan jebakan opsi TWK BKN." },
      { dayOfWeek: 2, dayName: "Selasa", category: "TIU", isExamDay: false, title: "TIU: Final Review & Time Management", description: "Strategi skip-and-solve dan rumus pamungkas TIU." },
      { dayOfWeek: 3, dayName: "Rabu", category: "TKP", isExamDay: false, title: "TKP: Anti Radikalisme & Final Review", description: "Deteksi sikap toleran, moderat, dan netralitas ASN poin 5." },
      { dayOfWeek: 4, dayName: "Kamis", category: "CAMPURAN", isExamDay: false, title: "Drill Campuran TWK + TIU", description: "Simulasi perpindahan fokus cepat antar subtes." },
      { dayOfWeek: 5, dayName: "Jumat", category: "CAMPURAN", isExamDay: false, title: "Drill Campuran TIU + TKP", description: "Menjaga stamina konsentrasi menjelang simulasi final." },
      { dayOfWeek: 6, dayName: "Sabtu", category: "UJIAN", isExamDay: true, title: "Grand Tryout CAT SKD #6", description: "Simulasi final 110 soal (100 menit) evaluasi menyeluruh." },
      { dayOfWeek: 7, dayName: "Minggu", category: "UJIAN", isExamDay: true, title: "Evaluasi Akhir & Pemetaan Kelemahan", description: "Review seluruh history nilai minggu 1 sampai 6." },
    ],
  },
];

async function main() {
  for (const week of WEEK_THEMES) {
    for (const day of week.days) {
      await prisma.daySchedule.upsert({
        where: {
          weekNumber_dayOfWeek: {
            weekNumber: week.weekNumber,
            dayOfWeek: day.dayOfWeek,
          },
        },
        update: {},
        create: {
          weekNumber: week.weekNumber,
          ...day,
        },
      });
    }
  }
  console.log("Seed selesai: 6 minggu x 7 hari (42 slot Kanban) siap digunakan.");
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
