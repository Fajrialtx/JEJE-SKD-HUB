# CPNS SKD Hub — E-Learning Harian & Simulasi CAT

Aplikasi e-learning CPNS pribadi **100% lokal (tanpa API Key)** berbasis **Next.js + Tailwind CSS + SQLite (Prisma)**.

## Fitur Utama
1. **Kanban Jadwal Harian (Senin – Minggu)**
   - Jadwal default: Senin TWK, Selasa TIU, Rabu TKP, Kamis Pendalaman TWK, Jumat Pendalaman TIU, Sabtu–Minggu Ujian Mingguan CAT SKD (semua bisa diedit langsung dari Kanban).
   - Klik hari untuk membuka **Materi Pembelajaran** dan **Latihan Soal Harian (5 atau 10 soal)**.
   - Setelah submit latihan soal, langsung menampilkan kunci jawaban & **Cara Pengerjaan Cepat & Efektif**.
2. **Bank Soal & Referensi Materi (PDF / Gambar)**
   - Upload PDF, PNG, JPG, WEBP, atau TXT melalui halaman **Bank Soal & Materi**.
   - Atau salin file langsung ke folder `storage/bank-soal/{TWK,TIU,TKP}` dan `storage/materi/{TWK,TIU,TKP}` lalu klik **Sinkronkan Folder Lokal**.
3. **Simulasi Ujian Mingguan CAT SKD & History**
   - Format resmi SKD CPNS: **110 soal (30 TWK, 35 TIU, 45 TKP)**, durasi **100 menit**, Passing Grade **65 / 80 / 166**.
   - Interface mirip CAT BKN (timer mundur, navigasi nomor 1–110, tanda ragu-ragu, auto-save).
   - Setelah submit, menampilkan skor per kategori, status Passing Grade, kunci jawaban + **cara pengerjaan cepat**, serta menyimpan **History Ujian** permanen di SQLite.

## Cara Menjalankan
```bash
npm.cmd run dev
```
Lalu buka `http://localhost:3000` di browser.

## Import Konten via CLI (oleh Asisten AI Workspace)
```bash
node scripts/import-content.mjs material path/to/materi.json
node scripts/import-content.mjs practice path/to/latihan.json
node scripts/import-content.mjs exam path/to/ujian-skd.json
```
