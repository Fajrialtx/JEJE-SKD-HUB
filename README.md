# JEJE-SKD-HUB (CPNS SKD E-Learning & CAT Simulator)

Aplikasi e-learning persiapan **SKD CPNS (TWK, TIU, TKP)** pribadi yang berjalan **100% lokal (tanpa API Key)** dengan tampilan **Kanban Multi-Minggu**, manajemen **Bank Soal PDF/Gambar**, dan **Simulasi Ujian Mingguan CAT BKN (110 soal / 100 menit)** lengkap dengan history nilai dan pembahasan cara pengerjaan cepat.

---

## Fitur Utama

1. **Kanban Belajar Multi-Minggu (Minggu 1 – Minggu 6+)**
   - Jadwal belajar terstruktur Senin–Minggu untuk 6 minggu penuh (dapat ditambah ke Minggu 7+ kapan saja langsung dari UI).
   - Penanda otomatis **Hari Ini**, ringkasan jumlah Bank Soal, Materi, Latsol, dan Ujian selesai.
   - Setiap jadwal hari bisa diedit langsung dari Kanban.

2. **Materi Pembelajaran & Memori Topik Anti-Duplikat**
   - Materi disusun dengan pendekatan efektif/strategis (dirangkum dari Bank Soal, lengkap dengan contoh soal, kunci jawaban, alasan lengkap, dan trik cepat < 54 detik/soal).
   - Semua materi minggu sebelumnya tersimpan permanen di SQLite dengan `topicKey` unik sehingga topik yang sudah pernah dibahas tidak akan diulang.
   - Dilengkapi menu **Lihat Semua Topik Tersimpan** dan script CLI `list-topics.mjs`.

3. **Latihan Soal Harian (5 – 10 Soal)**
   - Terhubung ke tiap hari di Kanban (`TWK`, `TIU`, `TKP`).
   - Setelah submit, langsung menampilkan skor, jawaban benar (atau bobot 1–5 untuk TKP), serta **Cara Pengerjaan Cepat & Efektif**.

4. **Bank Soal & Referensi Lokal (PDF / Gambar)**
   - Mendukung upload file **PDF, PNG, JPG, WEBP, TXT, MD** langsung dari browser.
   - Atau salin file langsung ke folder `storage/bank-soal/{TWK,TIU,TKP}` lalu klik **Sinkronkan Folder Lokal**.

5. **Simulasi Ujian Mingguan CAT SKD & History Nilai**
   - Mengikuti standar resmi CAT SKD CPNS: **110 soal** (`30 TWK`, `35 TIU`, `45 TKP`), durasi **100 menit**, Passing Grade **65 / 80 / 166**.
   - Fitur mirip CAT BKN: timer hitung mundur, panel navigasi nomor 1–110 (hijau terjawab, kuning ragu-ragu), auto-save jawaban & timer, dan auto-submit saat waktu habis.
   - Setelah selesai: tampilkan rincian nilai per subtes, status **Lulus/Belum PG**, review pembahasan cepat per soal, dan **History Ujian** tersimpan permanen beserta tanggal pengerjaan.

---

## Tech Stack

- **Framework**: Next.js (App Router) + React + TypeScript
- **Styling**: Tailwind CSS v4 + Lucide Icons
- **Database**: SQLite + Prisma ORM (`prisma/dev.db`)
- **Markdown Renderer**: `react-markdown` + `remark-gfm`

---

## Prasyarat

Pastikan di komputer sudah terpasang:
- **Node.js** versi 18 atau terbaru (disarankan Node.js 20+ / 24+)
- **Git**

---

## Langkah Clone & Install

### 1. Clone Repository
```bash
git clone https://github.com/Fajrialtx/JEJE-SKD-HUB.git
cd JEJE-SKD-HUB
```

### 2. Install Dependencies
- **Windows (PowerShell / CMD)**:
  ```powershell
  npm.cmd install
  ```
- **macOS / Linux / Git Bash**:
  ```bash
  npm install
  ```
  > *(Catatan: Pada Windows PowerShell yang memblokir `npm.ps1`, gunakan `npm.cmd` dan `npx.cmd`.)*

### 3. Buat File Environment (`.env`)
Salin `.env.example` menjadi `.env`:
- **Windows (PowerShell)**:
  ```powershell
  Copy-Item .env.example .env
  ```
- **macOS / Linux / Git Bash**:
  ```bash
  cp .env.example .env
  ```
Isi default `.env`:
```env
DATABASE_URL="file:./dev.db"
```

### 4. Setup Database SQLite & Seed Jadwal 6 Minggu
- **Windows (PowerShell)**:
  ```powershell
  npx.cmd prisma db push
  node prisma/seed.mjs
  ```
- **macOS / Linux / Git Bash**:
  ```bash
  npx prisma db push
  node prisma/seed.mjs
  ```
Perintah di atas akan membuat file database lokal `prisma/dev.db` dan mengisi 42 slot jadwal Kanban (Minggu 1 s/d Minggu 6, Senin–Minggu).

### 5. Jalankan Aplikasi
- **Windows (PowerShell)**:
  ```powershell
  npm.cmd run dev
  ```
- **macOS / Linux / Git Bash**:
  ```bash
  npm run dev
  ```
Buka browser dan akses: **http://localhost:3000**

---

## Struktur Folder Penting

```text
JEJE-SKD-HUB/
├── prisma/
│   ├── schema.prisma        # Skema tabel SQLite (Kanban, Materi, Soal, Ujian, Bank Soal)
│   ├── seed.mjs             # Seed jadwal 6 minggu (42 slot Kanban)
│   └── dev.db               # Database SQLite lokal (otomatis dibuat, tidak di-push ke Git)
├── scripts/
│   ├── list-topics.mjs      # Cek daftar semua topik materi yang sudah tersimpan
│   └── import-content.mjs   # Import materi, latsol, atau ujian SKD dari JSON ke SQLite
├── storage/
│   ├── bank-soal/{TWK,TIU,TKP}/  # Folder bank soal referensi (PDF/Gambar)
│   └── materi/{TWK,TIU,TKP}/     # Folder referensi materi tambahan (opsional)
├── src/
│   ├── app/                 # Halaman UI (Kanban, Hari, Latihan, Bank Soal, Ujian) & API Routes
│   ├── components/          # Komponen UI (Navbar, dll.)
│   └── lib/                 # Prisma client, konstanta SKD, dan helper storage
├── GEMINI.md                # Memori & pedoman permanen penyusunan materi/soal AI
└── .env.example             # Template konfigurasi environment
```

---

## Helper CLI (Import Konten & Cek Memori Topik)

Untuk mengecek semua topik materi yang sudah ada di database (agar tidak duplikat):
```bash
node scripts/list-topics.mjs
```

Untuk memasukkan konten hasil generate (JSON) langsung ke SQLite:
```bash
node scripts/import-content.mjs material path/to/materi.json
node scripts/import-content.mjs practice path/to/latihan.json
node scripts/import-content.mjs exam path/to/ujian-skd.json
```

## Build Production (Opsional)
```bash
npm.cmd run build
npm.cmd run start
```
