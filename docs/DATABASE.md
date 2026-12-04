# Basis data TaskFlow

TaskFlow memakai **MariaDB 11.4** dengan basis data `taskflow`, charset `utf8mb4`, dan collation
`utf8mb4_unicode_ci`. Semua tabel dibuat lewat migrasi Rust di `database/migrations`, dan
dijalankan dengan:

```bash
cargo run -- migrate:fresh   # hapus semua tabel lalu migrasi ulang
cargo run -- db:seed         # isi data contoh
```

## 1. Peta relasi

```
                 ┌─────────┐
                 │  users  │
                 └────┬────┘
        ┌─────────────┼──────────────┬───────────────┐
        │             │              │               │
   ┌────▼────┐   ┌────▼────┐    ┌────▼─────┐    ┌────▼────┐
   │ courses │   │  tasks  │    │documents │    │ quizzes │
   └────┬────┘   └─────────┘    └──────────┘    └────┬────┘
        │                                           │
   ┌────▼──────────────┐                       ┌────▼──────┐
   │ grade_components  │                       │ questions │
   └───────────────────┘                       └───────────┘

   ┌──────────┐        ┌──────────────────┐
   │ attempts │────────│ attempt_answers  │
   └──────────┘        └──────────────────┘
```

Aturan penghapusan:

- Menghapus **pengguna** menghapus seluruh datanya (cascade).
- Menghapus **mata kuliah** menghapus komponen nilainya (cascade), tetapi tugas, materi, dan kuis
  yang terkait tetap ada dengan `course_id = NULL` (set null). Data mahasiswa tidak ikut hilang
  hanya karena mata kuliahnya dihapus.
- Menghapus **kuis** menghapus soal dan percobaannya (cascade).

## 2. Rincian tabel

### 2.1 `users`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | auto increment |
| `name` | varchar | nama lengkap |
| `email` | varchar, unik | dipakai untuk masuk |
| `email_verified_at` | timestamp null | disiapkan untuk verifikasi surel |
| `password` | varchar | hash Argon2 (`PasswordHash`) |
| `remember_token` | varchar null | untuk "ingat saya" |
| `semester` | int, default 1 | semester aktif, dipakai sebagai default formulir |
| `study_program` | varchar null | program studi |
| `target_gpa` | float null | target IP 0–4 untuk rencana target |
| `created_at`, `updated_at` | timestamp | diisi otomatis oleh model |

### 2.2 `courses`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | |
| `user_id` | bigint FK → `users.id` | cascade |
| `name` | varchar | |
| `code` | varchar null | mis. `IF3221` |
| `credits` | int, default 3 | bobot SKS |
| `lecturer`, `room` | varchar null | |
| `semester` | int, default 1 | pengelompokan semester |
| `note` | text null | aturan penilaian, jadwal konsultasi |
| `created_at`, `updated_at` | timestamp | |

Indeks: `(user_id, semester)` untuk daftar per semester.

### 2.3 `grade_components`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | |
| `course_id` | bigint FK → `courses.id` | cascade |
| `name` | varchar | mis. "UTS", "Tugas 1" |
| `kind` | varchar, default `assignment` | `assignment`, `quiz`, `midterm`, `final`, `practicum`, `other` |
| `weight` | int, default 0 | persen; total per mata kuliah dijaga ≤ 100 di handler |
| `score` | float null | `NULL` berarti belum dinilai |
| `created_at`, `updated_at` | timestamp | |

Indeks: `(course_id)`.

### 2.4 `tasks`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | |
| `user_id` | bigint FK → `users.id` | cascade |
| `course_id` | bigint null FK → `courses.id` | set null |
| `title` | varchar | |
| `notes` | text null | |
| `due_date` | date null | tanggal sipil, tanpa zona waktu |
| `priority` | varchar, default `normal` | `low`, `normal`, `high`, `urgent` |
| `status` | varchar, default `todo` | `todo`, `doing`, `done` |
| `progress` | int, default 0 | 0–100 |
| `completed_at` | timestamp null | diisi saat status menjadi `done` |
| `created_at`, `updated_at` | timestamp | |

Indeks: `(user_id, status)` untuk hitungan terbuka/selesai, `(user_id, due_date)` untuk daftar
mendatang dan terlambat.

### 2.5 `documents`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | |
| `user_id` | bigint FK → `users.id` | cascade |
| `course_id` | bigint null FK → `courses.id` | set null |
| `title` | varchar | judul yang ditampilkan |
| `description` | text null | |
| `path` | varchar | jalur relatif di disk, mis. `materi/1/xxxx.pdf` |
| `original_name` | varchar | nama asli untuk unduhan |
| `mime` | varchar null | tipe konten saat diunggah |
| `size` | bigint, default 0 | byte |
| `created_at`, `updated_at` | timestamp | |

Indeks: `(user_id, created_at)` untuk daftar terbaru.

Berkas fisik disimpan di disk `local` (`storage/app/private`), bukan di `public`, sehingga tidak
bisa diakses tanpa melewati handler unduhan yang memeriksa kepemilikan.

### 2.6 `quizzes` dan `questions`

`quizzes`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | |
| `user_id` | bigint FK → `users.id` | cascade |
| `course_id` | bigint null FK → `courses.id` | set null |
| `document_id` | bigint null FK → `documents.id` | set null; kuis boleh merujuk materi asal |
| `title` | varchar | |
| `description` | text null | |
| `created_at`, `updated_at` | timestamp | |

`questions`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | |
| `quiz_id` | bigint FK → `quizzes.id` | cascade |
| `prompt` | text | pertanyaan |
| `options` | json | larik 4 pilihan jawaban |
| `correct_index` | int, default 0 | indeks jawaban benar (0–3) |
| `explanation` | text null | pembahasan |
| `position` | int, default 0 | urutan tampil |
| `created_at`, `updated_at` | timestamp | |

Indeks: `(quiz_id, position)`.

### 2.7 `attempts` dan `attempt_answers`

`attempts`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | |
| `quiz_id` | bigint FK → `quizzes.id` | cascade |
| `user_id` | bigint FK → `users.id` | cascade |
| `correct_count` | int, default 0 | |
| `total_count` | int, default 0 | jumlah soal saat dikerjakan |
| `score` | float, default 0 | 0–100, dua desimal |
| `completed_at` | timestamp | waktu pengumpulan |
| `created_at`, `updated_at` | timestamp | |

Indeks: `(user_id, quiz_id)` untuk riwayat dan skor terbaik.

`attempt_answers`

| Kolom | Tipe | Catatan |
| --- | --- | --- |
| `id` | bigint PK | |
| `attempt_id` | bigint FK → `attempts.id` | cascade |
| `question_id` | bigint FK → `questions.id` | cascade |
| `selected_index` | int null | `NULL` bila soal dilewati |
| `is_correct` | boolean, default false | hasil penilaian saat itu |
| `created_at`, `updated_at` | timestamp | |

Indeks: `(attempt_id)`.

Jawaban disimpan per soal, bukan hanya skor, agar halaman hasil bisa menampilkan pilihan
pengguna berdampingan dengan kunci jawaban meskipun soal kuis diubah kemudian.

### 2.8 Tabel pendukung

| Tabel | Asal | Kegunaan |
| --- | --- | --- |
| `jobs`, `failed_jobs` | migrasi bawaan | antrean pekerjaan (`QUEUE_CONNECTION=database`) |

## 3. Pemetaan model

Setiap tabel punya satu berkas di `src/models` dengan makro `#[model]`. Tipe kolom mengikuti
tipe Rust:

| Kolom SQL | Tipe Rust |
| --- | --- |
| `varchar`, `text` | `String` / `Option<String>` |
| `int` | `i32` |
| `bigint` | `i64` |
| `float` | `f64` |
| `date` | `laravel::time::civil::Date` |
| `timestamp` | `laravel::time::Timestamp` |
| `json` | `serde_json::Value` |
| enum tersimpan sebagai teks | enum Rust dengan `#[derive(laravel::Enum)]` + `#[serde(rename_all = "snake_case")]` |

Kolom yang punya nilai bawaan ditandai `#[default]` pada struct model (mis. `Task::status`,
`Task::progress`) sehingga tidak wajib diisi saat `create!`.

## 4. Migrasi

Nama berkas migrasi menentukan urutan eksekusi dan menjadi identitas migrasi di tabel
`migrations`. Jangan mengganti nama berkas yang sudah dijalankan.

| Berkas | Isi |
| --- | --- |
| `0001_01_01_000000_create_users_table.rs` | `users` |
| `0001_01_01_000001_create_jobs_table.rs` | `jobs`, `failed_jobs` |
| `2026_12_03_000100_create_courses_table.rs` | `courses` |
| `2026_12_03_000200_create_tasks_table.rs` | `tasks` |
| `2026_12_03_000300_create_grade_components_table.rs` | `grade_components` |
| `2026_12_03_000400_create_documents_table.rs` | `documents` |
| `2026_12_03_000500_create_quizzes_table.rs` | `quizzes`, `questions` |
| `2026_12_03_000600_create_attempts_table.rs` | `attempts`, `attempt_answers` |

Menambah migrasi baru:

```bash
cargo run -- make:migration create_flashcards_table
```

`build.rs` menandai folder migrasi sebagai pemicu rebuild, jadi migrasi baru langsung ikut
ter-embed tanpa `cargo clean`.

## 5. Seeder

`database/seeders/mod.rs` membuat data contoh yang konsisten agar aplikasi langsung terlihat
hidup:

- 1 pengguna: **Arif Triyana** (`arif@taskflow.test` / `password`), semester 5, Teknik Informatika, target IP 4,00.
- 5 mata kuliah dengan 17 komponen nilai. Semua komponen yang sudah dinilai berada di atas 85,
  sehingga setiap mata kuliah berhuruf A dan IP semester tepat 4,00; sebagian UAS sengaja belum
  dinilai agar rencana target tetap punya arti.
- 11 tugas dengan tanggal relatif terhadap hari ini (ada yang lewat, hari ini, dan mendatang).
- 3 berkas materi (satu PDF, dua TXT) yang benar-benar ditulis ke disk lewat `storage::put`.
  PDF disematkan dari `database/seeders/files/panduan-oop.pdf` lewat `include_str!`.
- 2 kuis berisi 4 dan 3 soal pilihan ganda beserta pembahasan.

Tanggal relatif dihitung dari `laravel::time::today()`, jadi data contoh tetap relevan kapan pun
seeder dijalankan.

## 6. Catatan operasional

- **MariaDB 10.5+.** Laravel Rust memakai `INSERT … RETURNING` untuk membaca baris yang baru
  dibuat. MariaDB 10.4 (bawaan XAMPP lama) belum mendukungnya sehingga setiap `create!` gagal.
- **Zona waktu.** Kolom `date` disimpan sebagai tanggal murni; perhitungan "hari ini" memakai
  `laravel::time::today()` yang mengikuti zona waktu aplikasi, bukan waktu peramban.
- **Ukuran unggahan.** Batas 10 MB diterapkan di validasi (`max_kilobytes(10240)`), bukan hanya di
  sisi peramban.
