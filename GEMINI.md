# Memori & Pedoman Proyek CPNS SKD Hub

Aturan ini berlaku permanen untuk setiap sesi di workspace `c:\Project Je\CPNS`.

## 1. Filosofi Penyusunan Materi Pembelajaran (Wajib Diikuti)
- **Sumber Utama dari Bank Soal**: Materi pembelajaran tidak harus berasal dari file referensi materi terpisah. Materi **dirangkum dan dibedah langsung dari soal-soal yang ada di `storage/bank-soal/`** (PDF, gambar, atau teks).
- **Bukan Materi Konvensional / Textbook**: Jangan menyusun materi generik yang panjang, normatif, atau sama seperti modul bimbel pada umumnya.
- **Berpikir Kritis — Utamakan Cara Paling Efektif & Tepat**:
  - Bedah pola soal yang sering muncul, titik jebakan pembuat soal BKN, dan alasan logis di balik jawaban benar.
  - Jika ada cara, kerangka berpikir, rumus cepat, atau teknik eliminasi yang **lebih efektif dan lebih tepat** daripada cara standar yang biasa dipakai orang lain, **jadikan cara efektif itu sebagai inti materinya**.
  - Target praktis: materi harus langsung membantu pengguna menaklukkan soal SKD secara akurat di bawah **54 detik per soal** (110 soal / 100 menit).
- **Lengkap, Mendalam & Tidak Pelit Penjelasan**:
  - Jangan membuat materi yang singkat, dangkal, atau pelit detail. Meskipun tetap menghindari basa-basi textbook yang tidak relevan, setiap pola soal, konsep inti, aturan pengecualian, dan trik cepat **wajib dijelaskan secara tuntas, runtut, dan mudah dicerna** sampai pengguna benar-benar paham akar logikanya.
- **Wajib Sertakan Contoh Soal + Jawaban + Alasan Lengkap**:
  - Di setiap materi, **wajib sertakan 2–4 contoh soal representatif (termasuk tipe HOTS/jebakan)** lengkap dengan opsi **A–E**, **kunci jawaban** (atau urutan poin 5–1 untuk TKP), **alasan logis kenapa jawaban benar itu tepat sekaligus kenapa opsi pengecoh lain salah**, serta **cara pengerjaan paling cepat & efektif**.
- **Struktur Materi yang Disarankan (Markdown)**:
  1. **Peta Pola Soal** (dari hasil rangkuman bank soal)
  2. **Bedah Konsep & Kerangka Berpikir / Cara Paling Efektif** (tuntas, mendalam, tidak pelit detail)
  3. **Jebakan Umum, Pengecualian & Teknik Eliminasi Opsi**
  4. **Contoh Soal Representatif + Kunci Jawaban + Alasan Lengkap & Trik Cepat** (2–4 soal per materi)

## 2. Standar Pembuatan Latihan Soal & Ujian Mingguan
- **Latihan Harian**: 5–10 soal sesuai kategori hari pada Kanban (`TWK`, `TIU`, `TKP`).
- **Ujian Mingguan (Sabtu/Minggu)**: Simulasi CAT SKD **110 soal** (`30 TWK`, `35 TIU`, `45 TKP`), durasi **100 menit**, Passing Grade resmi **65 / 80 / 166**.
- **Aturan Skor**:
  - `TWK` & `TIU`: 1 opsi benar = `score: 5`, 4 opsi lain = `score: 0`.
  - `TKP`: 5 opsi wajib memiliki skor unik `1, 2, 3, 4, 5`; `correctOption` adalah opsi dengan skor `5`.
- **Pembahasan (`fastExplanation`)**: Wajib dibuat bersamaan dengan soalnya, fokus pada alasan kunci jawaban dan **cara pengerjaan paling cepat & efektif**.
- **Visual TIU Figural (SVG / Gambar)**:
  - Untuk soal TIU Figural (deret gambar, rotasi, pencerminan, analogi/ketidaksamaan bentuk) atau diagram, gunakan field `visualSvg` (SVG geometris presisi) atau `imageUrl` (gambar di `public/figural/`) pada soal maupun pada masing-masing opsi `A–E` (`options[].visualSvg` / `options[].imageUrl`).
  - Di dalam materi pembelajaran Markdown, gunakan blok kode ```` ```svg ... ``` ```` agar diagram/ilustrasi figural otomatis ter-render sebagai gambar vektor yang rapi.

## 3. Memori Topik & Kurikulum Multi-Minggu (Anti Duplikat — Wajib Diikuti)
- **Kanban mendukung multi-minggu** (default **Minggu 1 s/d Minggu 6**, dan bisa ditambah ke Minggu 7+ kapan saja).
- **Wajib Cek Memori Topik Sebelum Generate Materi Baru**:
  - Jalankan `node scripts/list-topics.mjs` sebelum membuat materi baru.
  - **Dilarang keras mengulang topik materi** yang sudah pernah di-generate di minggu-minggu sebelumnya. Semua materi lama tetap tersimpan permanen di SQLite.
  - Setiap materi wajib memiliki `weekNumber` (`1..6` dst.), `dayOfWeek` (`1..5`), dan `topicKey` unik (contoh: `twk:pilar-negara-pancasila`, `tiu:silogisme-ekuivalensi`).
- **Batch Generate 5–6 Minggu Sekaligus**: Ketika pengguna meminta generate kurikulum beberapa minggu sekaligus dari Bank Soal, rancang peta topik yang berbeda-beda dan progresif dari Minggu 1 sampai Minggu 6 (materi + latihan soal harian per hari) tanpa tumpang tindih topik.

## 4. Cara Memasukkan Konten ke Aplikasi (100% Lokal, Tanpa API Key)
- Database: SQLite (`prisma/dev.db`). Jangan hardcode soal/materi ke source code.
- Cek topik yang sudah ada: `node scripts/list-topics.mjs`
- Gunakan helper CLI berikut untuk memasukkan hasil generate langsung ke aplikasi (mendukung array multi-minggu & otomatis melewati topik duplikat):
  - Materi: `node scripts/import-content.mjs material <file.json>`
  - Latihan Harian: `node scripts/import-content.mjs practice <file.json>`
  - Ujian Mingguan: `node scripts/import-content.mjs exam <file.json>`
