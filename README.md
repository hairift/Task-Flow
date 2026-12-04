<p align="center">
  <img src="docs/assets/logo-mark.png" alt="Maskot TaskFlow" width="150" />
</p>

<h1 align="center">TaskFlow</h1>

<p align="center">
  <strong>Ruang kerja mahasiswa: tugas, nilai, materi, dan kuis latihan dalam satu tempat.</strong>
</p>

<p align="center">
  <a href="https://www.rust-lang.org/"><img alt="Rust" src="https://img.shields.io/badge/Rust-2024-000000?logo=rust&logoColor=white"></a>
  <a href="https://github.com/laravel/rust"><img alt="Laravel Rust" src="https://img.shields.io/badge/Laravel%20Rust-0.1.5-FF2D20?logo=laravel&logoColor=white"></a>
  <a href="https://inertiajs.com/"><img alt="Inertia" src="https://img.shields.io/badge/Inertia-3.x-9553E9?logo=inertia&logoColor=white"></a>
  <a href="https://react.dev/"><img alt="React" src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black"></a>
  <a href="https://mariadb.org/"><img alt="MariaDB" src="https://img.shields.io/badge/MariaDB-11.4-003545?logo=mariadb&logoColor=white"></a>
</p>

<p align="center">
  <img src="docs/screenshots/04-dasbor.png" alt="Dasbor TaskFlow" width="900" />
</p>

---

## Daftar isi

- [Tentang proyek](#tentang-proyek)
- [Fitur](#fitur)
- [Tangkapan layar](#tangkapan-layar)
- [Teknologi](#teknologi)
- [Arsitektur singkat](#arsitektur-singkat)
- [Menjalankan di komputer lokal](#menjalankan-di-komputer-lokal)
- [Akun demo](#akun-demo)
- [Perintah yang sering dipakai](#perintah-yang-sering-dipakai)
- [Pengujian](#pengujian)
- [Struktur basis data](#struktur-basis-data)
- [Dokumentasi lanjutan](#dokumentasi-lanjutan)
- [Catatan pengembangan](#catatan-pengembangan)
- [Penulis](#penulis)

## Tentang proyek

TaskFlow adalah aplikasi web untuk mahasiswa yang ingin merapikan satu semester dalam satu
ruang kerja. Semua data perkuliahan — daftar tugas beserta tenggat, komponen nilai tiap mata
kuliah, berkas materi, dan kuis latihan — tersimpan per akun sehingga hanya pemiliknya yang
bisa melihat.

Aplikasi ini dibangun **full-stack dengan Rust** memakai **Laravel Rust** (`laravel-rust` 0.1.5),
framework web bergaya Laravel yang berjalan di atas [Axum](https://github.com/tokio-rs/axum).
Antarmuka memakai **Inertia.js + React 19 + TypeScript + Tailwind CSS 4**, jadi tidak ada API
JSON terpisah: handler Rust mengirim props, React merender halaman.

Sengaja tidak ada chatbot AI. Fokusnya empat hal yang benar-benar dipakai mahasiswa setiap hari:
mencatat tugas, menghitung nilai, menyimpan materi, dan berlatih soal.

## Fitur

### 1. Manajemen tugas

- Judul, catatan, mata kuliah, tenggat, prioritas (rendah/normal/tinggi/mendesak), dan progres 0–100%.
- Status tiga tahap: belum mulai, dikerjakan, selesai. Menandai selesai otomatis mengisi progres 100% dan waktu selesai.
- Penyaring cepat: terbuka, hari ini, terlambat, selesai, semua; plus filter mata kuliah, prioritas, dan pencarian judul/catatan.
- Pengurutan cerdas: tugas terbuka lebih dulu, lalu tenggat terdekat, lalu prioritas.
- Label tenggat ramah dibaca ("Hari ini", "Besok", "3 hari lagi", "Lewat 1 hari").

### 2. Kalkulator nilai dan IP

- Komponen nilai per mata kuliah (tugas, kuis, UTS, UAS, praktikum, lain-lain) dengan bobot persen.
- Nilai akhir = rata-rata berbobot dari komponen yang **sudah** dinilai, sehingga angka tetap masuk akal saat semester belum selesai.
- Huruf mutu dan bobot mutu mengikuti skala 85/A/4.0 sampai 0/E/0.0, lengkap dengan predikat.
- IP semester dan IP kumulatif dihitung dari bobot SKS tiap mata kuliah.
- Rencana target IP: menghitung rata-rata bobot mutu yang masih dibutuhkan pada SKS yang belum dinilai, dan memberi tahu bila target sudah tidak mungkin.
- Penjagaan total bobot: komponen baru ditolak bila total bobot melebihi 100%.

### 3. Koleksi materi

- Unggah PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, CSV, TXT, dan gambar sampai 10 MB.
- Berkas disimpan per pengguna di disk `local`, nama asli dipertahankan untuk unduhan.
- **Pratinjau langsung di peramban** untuk PDF, gambar, TXT, dan CSV — tanpa perlu mengunduh dulu.
  Berkas kantor (DOCX/XLSX/PPTX) menampilkan ajakan mengunduh karena peramban tidak bisa merendernya.
- Dikelompokkan per mata kuliah, dengan pencarian judul/nama berkas dan penyaring jenis berkas.
- Unduhan dan pratinjau melewati pemeriksaan kepemilikan, jadi tautan berkas pengguna lain tidak bisa ditebak.

### 4. Kuis latihan

- Buat kuis dari materi kuliah, lalu tambahkan soal pilihan ganda (4 opsi) beserta pembahasan.
- Mengerjakan kuis dengan progres pengisian, lalu skor langsung dihitung dan disimpan sebagai percobaan.
- Halaman hasil menampilkan jawaban benar/salah per soal beserta pembahasan.
- Riwayat percobaan, skor terbaik, dan rata-rata skor tampil di daftar kuis.

### 5. Akun dan keamanan

- Registrasi, masuk, keluar, dan "ingat saya".
- Kata sandi di-hash (Argon2 lewat `laravel::hash`), sesi diperbarui saat login untuk mencegah session fixation.
- Ganti kata sandi dari halaman profil; perangkat lain otomatis keluar.
- Setiap query difilter dengan `user_id`, dan setiap route model binding diperiksa kepemilikannya (`404`, bukan `403`, agar keberadaan data tidak bocor).

## Tangkapan layar

| Beranda | Masuk |
| --- | --- |
| ![Beranda](docs/screenshots/01-beranda.png) | ![Masuk](docs/screenshots/02-masuk.png) |

| Dasbor | Daftar tugas |
| --- | --- |
| ![Dasbor](docs/screenshots/04-dasbor.png) | ![Tugas](docs/screenshots/05-tugas.png) |

| Formulir tugas | Detail tugas |
| --- | --- |
| ![Formulir tugas](docs/screenshots/06-tugas-baru.png) | ![Detail tugas](docs/screenshots/07-tugas-detail.png) |

| Mata kuliah | Detail mata kuliah |
| --- | --- |
| ![Mata kuliah](docs/screenshots/08-mata-kuliah.png) | ![Detail mata kuliah](docs/screenshots/09-mata-kuliah-detail.png) |

| Nilai dan IP | Koleksi materi |
| --- | --- |
| ![Nilai](docs/screenshots/10-nilai.png) | ![Materi](docs/screenshots/11-materi.png) |

| Unggah materi | Daftar kuis |
| --- | --- |
| ![Unggah materi](docs/screenshots/12-materi-unggah.png) | ![Kuis](docs/screenshots/13-kuis.png) |

| Penyusun soal kuis | Mengerjakan kuis |
| --- | --- |
| ![Detail kuis](docs/screenshots/14-kuis-detail.png) | ![Kerjakan kuis](docs/screenshots/15-kuis-kerjakan.png) |

| Pratinjau materi | Profil dan pengaturan |
| --- | --- |
| ![Pratinjau materi](docs/screenshots/12b-materi-detail.png) | ![Profil](docs/screenshots/16-profil.png) |

| Daftar akun |
| --- |
| ![Daftar](docs/screenshots/03-daftar.png) |

### Tampilan responsif

Tata letak diuji pada 390 px (ponsel), 768 px (tablet), dan 1440 px (desktop). Di layar kecil
sidebar berubah menjadi laci geser, tabel nilai menyembunyikan kolom sekunder, dan pratinjau
berkas memberi jalan pintas ke tab baru.

| Ponsel — dasbor | Ponsel — tugas |
| --- | --- |
| ![Dasbor ponsel](docs/screenshots/mobile-dasbor.png) | ![Tugas ponsel](docs/screenshots/mobile-tugas.png) |

| Tablet — dasbor | Tablet — nilai |
| --- | --- |
| ![Dasbor tablet](docs/screenshots/tablet-dasbor.png) | ![Nilai tablet](docs/screenshots/tablet-nilai.png) |

## Teknologi

| Lapisan | Pilihan | Keterangan |
| --- | --- | --- |
| Bahasa | Rust 2024 | `rust-version = "1.99"` |
| Framework | `laravel-rust` 0.1.5 | Routing, ORM, validasi, sesi, auth, storage, Inertia |
| Web server | Axum (lewat Laravel Rust) | `cargo run -- serve` |
| Basis data | MariaDB 11.4 | Driver `database-mysql`, URL `mariadb://` |
| Frontend | React 19 + TypeScript 5.9 | Halaman di `resources/js/pages` |
| Jembatan | Inertia.js 3 | Tanpa API terpisah |
| Styling | Tailwind CSS 4 | Token desain di `resources/css/app.css` |
| Build | Vite Plus (`vp`) | `npm run build` / `npm run dev` |
| Ikon | lucide-react | Ikon garis asli, bukan emoji |
| Font | Plus Jakarta Sans, Newsreader | Dimuat lewat `@fontsource-variable` |

## Arsitektur singkat

```
permintaan HTTP
      │
      ▼
Router (src/routes/web.rs)  ── middleware web: sesi, CSRF, Inertia
      │
      ▼
Handler (src/http/handlers/*.rs)
      │   ├─ Valid<T>        → validasi input (src/http/handlers, #[laravel::input])
      │   ├─ Authenticated<User> → pengguna dari guard sesi
      │   └─ Model           → route model binding (Task, Course, …)
      ▼
Model + layanan (src/models, src/services)
      │   ├─ grades.rs   → skor akhir, IP, rencana target (fungsi murni + unit test)
      │   └─ calendar.rs → aritmetika tanggal sipil (fungsi murni + unit test)
      ▼
inertia::render("halaman/React", props!{ … })
      │
      ▼
React 19 (resources/js/pages/**)  ← props bertipe di resources/js/types.ts
```

- **Handler tipis, logika di layanan.** Perhitungan nilai dan tanggal tidak menyentuh database sehingga bisa diuji tanpa server.
- **Satu sumber kebenaran untuk navigasi.** `HandleInertiaRequests` membagikan `auth.user`, `nav.openTasks`, dan `toast` ke semua halaman.
- **Desain sebagai sistem.** Warna, radius, bayangan, dan kelas komponen (`.surface`, `.btn`, `.field`, `.badge`, `.nav-link`, `.task-row`) didefinisikan sekali di `resources/css/app.css`.

Detail lengkap: [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md).

## Menjalankan di komputer lokal

### Prasyarat

- Rust 1.99+ (`rustup toolchain install stable`)
- Node.js 22.18+ dan npm
- MariaDB **10.5 atau lebih baru** — Laravel Rust memakai `INSERT … RETURNING` untuk membuat baris,
  dan MariaDB baru mendukungnya sejak 10.5. Panduan ini memakai MariaDB 11.4 di port **3307**.

### 1. Siapkan basis data

```sql
CREATE DATABASE taskflow CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'taskflow'@'127.0.0.1' IDENTIFIED BY 'taskflow';
GRANT ALL PRIVILEGES ON taskflow.* TO 'taskflow'@'127.0.0.1';
FLUSH PRIVILEGES;
```

### 2. Siapkan aplikasi

```bash
git clone https://github.com/hairift/Task-Flow.git
cd Task-Flow

cp .env.example .env
cargo run -- key:generate      # membuat APP_KEY

npm install
npm run build                  # atau `npm run dev` saat mengembangkan

cargo run -- migrate:fresh     # membuat tabel
cargo run -- db:seed           # data contoh + akun demo
cargo run -- serve             # http://127.0.0.1:8000
```

Sesuaikan `DATABASE_URL` di `.env` bila port atau kredensial basis data berbeda:

```dotenv
DB_CONNECTION=mariadb
DATABASE_URL=mariadb://taskflow:taskflow@127.0.0.1:3307/taskflow
```

### 3. Mode pengembangan

```bash
npm run dev
```

Perintah ini menjalankan dua proses sekaligus: `cargo run` (server, restart otomatis lewat nodemon)
dan `vp dev` (Vite, hot reload untuk React dan CSS).

## Akun demo

Seeder membuat satu akun berisi 5 mata kuliah, 17 komponen nilai, 11 tugas, 3 materi, dan 2 kuis.
Semua komponen yang sudah dinilai berada di atas 85, jadi IP semester tampil **4,00**.

| Surel | Kata sandi |
| --- | --- |
| `arif@taskflow.test` | `password` |

Data mata kuliah yang dipakai:

| Mata kuliah | Kode | SKS | Dosen | Ruang |
| --- | --- | --- | --- | --- |
| Pemrograman Berorientasi Objek | IF3221 | 3 | Hilman Lesmana, S.T., M.S.F. | HUB-205 |
| Sistem Basis Data | IF3232 | 3 | Petrus Sokibi, S.Kom., M.Kom. | 202 |
| Analisis dan Desain Perangkat Lunak | IF3111 | 3 | Ridho Taufiq Subagio, S.T., M.Kom. | HUB-205 |
| Administrasi Jaringan | IF3141 | 2 | Unang Solihin, M.Kom. | 202 |
| Kecerdasan Buatan | IF3271 | 3 | Marsani Asfi, S.Si., M.Si. | Auditorium |

## Perintah yang sering dipakai

| Perintah | Kegunaan |
| --- | --- |
| `cargo run -- serve` | Menjalankan server di `127.0.0.1:8000` |
| `cargo run -- migrate` | Menjalankan migrasi yang tertunda |
| `cargo run -- migrate:fresh` | Menghapus semua tabel lalu migrasi ulang |
| `cargo run -- migrate:status` | Melihat status migrasi |
| `cargo run -- db:seed` | Mengisi data contoh |
| `cargo run -- key:generate` | Membuat `APP_KEY` |
| `npm run dev` | Server + Vite dalam mode pengembangan |
| `npm run build` | Build aset produksi ke `public/build` |
| `npm run types:check` | Pemeriksaan tipe TypeScript |
| `npm run check` | Format + lint (Vite Plus) |
| `cargo fmt` | Merapikan format Rust |
| `cargo clippy` | Lint Rust |

## Pengujian

```bash
cargo test
```

Unit test saat ini mencakup:

- `src/services/grades.rs` — ambang huruf mutu, bobot mutu, rata-rata berbobot per SKS, dan rencana target IP.
- `src/services/calendar.rs` — aritmetika tanggal (hari epoch, penambahan hari, selisih hari, nama hari) termasuk tahun kabisat.

Test integrasi HTTP bisa ditulis dengan `src/testing.rs` yang sudah menyiapkan aplikasi
(`configure().for_testing(...).refresh_database()`).

## Struktur basis data

```
users ──┬── courses ──┬── grade_components
        │             ├── tasks
        │             ├── documents
        │             └── quizzes ── questions
        ├── tasks
        ├── documents
        ├── quizzes
        └── attempts ── attempt_answers
```

| Tabel | Isi | Kunci asing |
| --- | --- | --- |
| `users` | Akun, semester aktif, program studi, target IP | — |
| `courses` | Mata kuliah, SKS, dosen, ruang | `user_id` → `users` (cascade) |
| `grade_components` | Komponen nilai, jenis, bobot, skor | `course_id` → `courses` (cascade) |
| `tasks` | Tugas, tenggat, prioritas, status, progres | `user_id` (cascade), `course_id` (set null) |
| `documents` | Metadata berkas materi | `user_id` (cascade), `course_id` (set null) |
| `quizzes` | Kuis latihan | `user_id` (cascade), `course_id`/`document_id` (set null) |
| `questions` | Soal pilihan ganda, opsi (JSON), kunci, pembahasan | `quiz_id` → `quizzes` (cascade) |
| `attempts` | Percobaan kuis, jumlah benar, skor | `quiz_id`, `user_id` (cascade) |
| `attempt_answers` | Jawaban per soal dalam satu percobaan | `attempt_id`, `question_id` (cascade) |

Detail kolom, indeks, dan alasan pemilihannya: [docs/DATABASE.md](docs/DATABASE.md).

## Dokumentasi lanjutan

| Berkas | Isi |
| --- | --- |
| [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md) | Struktur folder, alur permintaan, pola handler, sistem desain |
| [docs/DATABASE.md](docs/DATABASE.md) | Skema tiap tabel, relasi, indeks, migrasi, seeder |
| [docs/FITUR.md](docs/FITUR.md) | Alur tiap fitur, rumus nilai, aturan validasi |
| [docs/LARAVEL-RUST.md](docs/LARAVEL-RUST.md) | Catatan API Laravel Rust 0.1.5, jebakan, dan daftar galat yang pernah muncul |

## Catatan pengembangan

- **Laravel Rust masih 0.x.** API-nya bisa berubah antar versi minor. Selalu cek
  `Cargo.lock` sebelum memperbarui, dan baca `docs/` di repositori framework bila ada perilaku
  yang tidak sesuai dugaan.
- **MariaDB wajib 10.5+.** Versi 10.4 (bawaan XAMPP lama) akan gagal saat membuat baris karena
  belum mendukung `INSERT … RETURNING`.
- **Jangan mengubah nama berkas migrasi** setelah dijalankan; nama berkas adalah identitas migrasi.
- **Aset gambar** ada di `public/images` (dipakai aplikasi) dan `docs/assets` (dipakai dokumentasi).
- **Skrip aset** ada di `scripts/`: `logo_transparent.py` membuat ulang logo transparan dari PNG
  asli (latar dihapus lewat flood fill dari tepi, bukan per warna putih global, supaya wajah
  maskot tetap utuh), dan `buat_pdf_contoh.py` membuat PDF contoh untuk seeder.

## Penulis

**Arif Triyana**

- GitHub: [@hairift](https://github.com/hairift)
- Repositori: [hairift/Task-Flow](https://github.com/hairift/Task-Flow)

Logo dan maskot TaskFlow dibuat khusus untuk proyek ini — berkas aslinya tersedia di
[`docs/assets/logo-taskflow-transparan.png`](docs/assets/logo-taskflow-transparan.png).
