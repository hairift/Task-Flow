# Alur fitur TaskFlow

Dokumen ini menjelaskan perilaku tiap fitur dari sisi pengguna sekaligus aturan teknis di
belakangnya: rute, validasi, dan rumus yang dipakai.

## Daftar rute

Semua rute halaman memakai metode `GET`; aksi formulir memakai `POST`, `PUT`, `PATCH`, atau
`DELETE` sesuai maknanya.

### Tamu

| Metode | Rute | Handler | Keterangan |
| --- | --- | --- | --- |
| GET | `/` | `dashboard::welcome` | Beranda publik, tetap bisa dibuka setelah masuk |
| GET/POST | `/masuk` | `auth::show_login` / `auth::login` | Pengguna yang sudah masuk diarahkan ke dasbor |
| GET/POST | `/daftar` | `auth::show_register` / `auth::register` | |

### Perlu masuk

| Metode | Rute | Handler |
| --- | --- | --- |
| POST | `/keluar` | `auth::logout` |
| GET | `/dasbor` | `dashboard::show` |
| GET | `/tugas` | `tasks::index` |
| GET | `/tugas/baru` | `tasks::create` |
| POST | `/tugas` | `tasks::store` |
| GET | `/tugas/{task}` | `tasks::show` |
| GET | `/tugas/{task}/ubah` | `tasks::edit` |
| PUT | `/tugas/{task}` | `tasks::update` |
| PATCH | `/tugas/{task}/status` | `tasks::set_status` |
| DELETE | `/tugas/{task}` | `tasks::destroy` |
| GET | `/mata-kuliah` | `courses::index` |
| GET | `/mata-kuliah/baru` | `courses::create` |
| POST | `/mata-kuliah` | `courses::store` |
| GET | `/mata-kuliah/{course}` | `courses::show` |
| GET | `/mata-kuliah/{course}/ubah` | `courses::edit` |
| PUT | `/mata-kuliah/{course}` | `courses::update` |
| DELETE | `/mata-kuliah/{course}` | `courses::destroy` |
| GET | `/nilai` | `grades::index` |
| POST | `/mata-kuliah/{course}/komponen` | `grades::store_component` |
| PUT | `/komponen/{grade_component}` | `grades::update_component` |
| DELETE | `/komponen/{grade_component}` | `grades::destroy_component` |
| GET | `/materi` | `documents::index` |
| GET | `/materi/unggah` | `documents::create` |
| POST | `/materi` | `documents::store` |
| GET | `/materi/{document}` | `documents::show` |
| GET | `/materi/{document}/unduh` | `documents::download` |
| GET | `/materi/{document}/lihat` | `documents::preview` |
| DELETE | `/materi/{document}` | `documents::destroy` |
| GET | `/kuis` | `quizzes::index` |
| GET | `/kuis/baru` | `quizzes::create` |
| POST | `/kuis` | `quizzes::store` |
| GET | `/kuis/{quiz}` | `quizzes::show` |
| POST | `/kuis/{quiz}/soal` | `quizzes::store_question` |
| DELETE | `/kuis/{quiz}` | `quizzes::destroy` |
| GET | `/kuis/{quiz}/kerjakan` | `quizzes::take` |
| POST | `/kuis/{quiz}/kerjakan` | `quizzes::submit` |
| GET | `/kuis/hasil/{attempt}` | `quizzes::result` |
| DELETE | `/soal/{question}` | `quizzes::destroy_question` |
| GET/PUT | `/profil` | `profile::edit` / `profile::update` |
| PUT | `/profil/sandi` | `profile::update_password` |

Rute yang tidak dikenal ditangani `route.fallback` dan menghasilkan halaman galat 404 bergaya
TaskFlow.

## 1. Akun

### Masuk

- Masukan: `email`, `password`, `remember` (opsional).
- Aturan: surel wajib dan berformat surel; kata sandi wajib.
- Bila kredensial salah, Laravel Rust mengembalikan pengguna ke formulir dengan pesan
  "These credentials do not match our records." pada kolom surel.
- Setelah berhasil, pengguna diarahkan ke halaman yang tadi ingin dibuka (`Redirect::intended`),
  atau ke dasbor bila tidak ada.
- Sesi diperbarui saat login sehingga ID sesi lama tidak bisa dipakai ulang.

### Daftar

- Masukan: `name`, `email`, `password`, `password_confirmation`, `semester`.
- Aturan: nama maksimal 80 karakter; surel wajib, unik di tabel `users`, dan berformat surel;
  kata sandi minimal 8 karakter dan harus sama dengan konfirmasinya; semester 1–14 (opsional,
  bawaan 1).
- Setelah akun dibuat, pengguna langsung masuk dan mendapat toast penyambutan.

### Ganti kata sandi

- Masukan: `current_password`, `password`, `password_confirmation`.
- Aturan: kata sandi lama harus cocok (`current_password`), kata sandi baru minimal 8 karakter
  dan terkonfirmasi.
- Efek samping: token "ingat saya" diganti, sehingga perangkat lain otomatis keluar.

## 2. Tugas

### Daftar tugas

Penyaring yang tersedia (`?filter=`):

| Nilai | Isi |
| --- | --- |
| `open` (bawaan) | Semua yang statusnya bukan `done` |
| `today` | Tenggat hari ini dan belum selesai |
| `overdue` | Tenggat sudah lewat dan belum selesai |
| `done` | Sudah selesai |
| `all` | Semua tugas |

Ditambah `?course=`, `?priority=`, dan `?q=` (mencari di judul dan catatan).

Urutan tampil: tugas terbuka lebih dulu, lalu tenggat terdekat (tanpa tenggat di akhir), lalu
prioritas (mendesak → rendah), lalu yang terbaru.

Empat angka di atas daftar (terbuka, hari ini, terlambat, selesai) dihitung dari seluruh tugas,
bukan dari hasil saring, agar lencana navigasi selalu konsisten.

### Menyimpan tugas

| Kolom | Aturan |
| --- | --- |
| `title` | wajib, maksimal 160 karakter |
| `notes` | opsional, maksimal 4000 karakter |
| `due_date` | opsional, harus tanggal yang valid (`YYYY-MM-DD`) |
| `priority` | wajib, salah satu `low`/`normal`/`high`/`urgent` |
| `status` | opsional, salah satu `todo`/`doing`/`done` |
| `progress` | opsional, 0–100 |
| `course_id` | opsional, harus mata kuliah milik pengguna |

Bila status `done`, progres dipaksa 100 dan `completed_at` diisi. Bila status dikembalikan ke
`todo`/`doing`, `completed_at` dikosongkan lagi.

### Ubah status cepat

`PATCH /tugas/{id}/status` hanya menerima `status`, dipakai oleh kotak centang di daftar dan
dasbor. Handler yang sama menjaga agar progres dan `completed_at` tetap konsisten.

## 3. Nilai dan IP

### Komponen nilai

| Kolom | Aturan |
| --- | --- |
| `name` | wajib, maksimal 80 karakter |
| `kind` | wajib, salah satu `assignment`/`quiz`/`midterm`/`final`/`practicum`/`other` |
| `weight` | wajib, 1–100 |
| `score` | opsional, 0–100 |

Penjagaan bobot: jumlah bobot komponen yang sudah ada ditambah bobot baru tidak boleh melebihi
100. Bila melebihi, handler mengembalikan galat validasi pada kolom `weight` dengan pesan
"Total bobot komponen tidak boleh melebihi 100%." Saat mengubah komponen, bobot komponen itu
sendiri tidak ikut dihitung.

### Rumus nilai akhir

Untuk komponen yang sudah punya skor:

```
nilai_akhir = Σ(skor_i × bobot_i) / Σ(bobot_i)      untuk semua i yang skornya terisi
```

Komponen yang belum dinilai tidak dianggap nol, sehingga nilai sementara tidak menyesatkan.
Persentase bobot yang sudah terpakai ditampilkan di halaman mata kuliah ("Bobot terpakai 65%
dari 100%").

### Huruf dan bobot mutu

| Ambang | Huruf | Mutu | Predikat |
| --- | --- | --- | --- |
| ≥ 85 | A | 4,0 | Istimewa |
| ≥ 80 | A- | 3,7 | Sangat baik |
| ≥ 75 | B+ | 3,3 | Baik |
| ≥ 70 | B | 3,0 | Baik |
| ≥ 65 | B- | 2,7 | Cukup baik |
| ≥ 60 | C+ | 2,3 | Cukup baik |
| ≥ 55 | C | 2,0 | Cukup |
| ≥ 40 | D | 1,0 | Kurang |
| < 40 | E | 0,0 | Perbaikan |

### IP semester dan kumulatif

```
IP = Σ(bobot_mutu_mata_kuliah × SKS) / Σ(SKS yang sudah punya huruf mutu)
```

Mata kuliah tanpa nilai akhir belum masuk perhitungan, tetapi SKS-nya tetap dihitung pada
"rencana target" sebagai SKS tersisa.

### Rencana target IP

Dengan `target` (dari profil), `SKS_total`, `SKS_ter nilai`, dan `mutu_terkumpul`:

```
mutu_dibutuhkan = (target × SKS_total − mutu_terkumpul) / (SKS_total − SKS_ter nilai)
```

- `mutu_dibutuhkan ≤ 4,00` → target masih mungkin; pesan menyebutkan angka yang harus dicapai.
- `mutu_dibutuhkan > 4,00` → target tidak mungkin; pesan menjelaskan bahwa target melewati batas.
- `SKS_total − SKS_ter nilai = 0` → semua nilai lengkap; pesan menyatakan target tercapai atau tidak.

## 4. Koleksi materi

### Unggah

| Kolom | Aturan |
| --- | --- |
| `title` | wajib, maksimal 140 karakter |
| `description` | opsional, maksimal 1000 karakter |
| `course_id` | opsional, harus mata kuliah milik pengguna |
| `file` | wajib; PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, CSV, TXT, PNG, JPG/JPEG, WEBP; maksimal 10 MB |

Berkas disimpan ke `materi/{user_id}/` pada disk `local` dengan nama acak; nama asli disimpan di
kolom `original_name` untuk dipakai saat mengunduh.

### Daftar dan unduh

- Penyaring: `?course=`, `?kind=` (pdf, image, sheet, slide, document, file), dan `?q=`.
- Jenis berkas ditentukan dari ekstensi nama asli, bukan dari MIME yang bisa dipalsukan.
- Unduhan memakai `storage::download(...).name(original_name)` sehingga peramban menyimpan berkas
  dengan nama yang dikenali pengguna.

### Pratinjau

- `GET /materi/{document}/lihat` menyajikan berkas dengan `Content-Disposition: inline`.
- Tipe konten diambil dari `preview_mime()`: MIME tersimpan dipakai bila spesifik, kalau tidak
  ekstensi berkas jadi cadangan (misalnya unggahan yang terkirim sebagai `application/octet-stream`).
- Respons disusun sendiri, bukan lewat `storage::response`, karena penyaji bawaan menambahkan
  `Content-Security-Policy: sandbox` yang membuat penampil PDF peramban menolak menggambar halaman.
- Hanya PDF, gambar, TXT, dan CSV yang ditandai `previewable()`. Berkas kantor tetap bisa diunduh,
  dan antarmuka menampilkan ajakan mengunduh alih-alih bingkai kosong.

## 5. Kuis

### Membuat kuis

| Kolom | Aturan |
| --- | --- |
| `title` | wajib, maksimal 140 karakter |
| `description` | opsional, maksimal 1000 karakter |
| `course_id` | opsional |
| `document_id` | opsional, merujuk materi asal soal |

### Menambah soal

| Kolom | Aturan |
| --- | --- |
| `prompt` | wajib, maksimal 600 karakter |
| `option_a` … `option_d` | wajib, masing-masing maksimal 240 karakter |
| `correct_index` | wajib, 0–3 |
| `explanation` | opsional, maksimal 800 karakter |

Urutan soal mengikuti `position` yang diisi dari jumlah soal yang sudah ada.

### Mengerjakan

- Halaman `/kuis/{id}/kerjakan` menampilkan semua soal sekaligus dengan penghitung "x/y terjawab".
- Jawaban dikirim sebagai objek `{ "<question_id>": <index> }` pada satu permintaan `POST`.
- Skor:

```
skor = (jumlah_benar / jumlah_soal) × 100    dibulatkan 2 desimal
```

- Setiap percobaan menyimpan satu baris `attempts` dan satu baris `attempt_answers` per soal,
  termasuk soal yang dilewati (`selected_index = NULL`, `is_correct = false`).
- Halaman hasil menampilkan skor, jumlah benar, dan daftar soal dengan penanda benar/salah serta
  pembahasan.

### Riwayat

Daftar kuis menampilkan jumlah soal, jumlah percobaan, skor terakhir, dan skor terbaik per kuis,
serta rata-rata seluruh percobaan di kartu ringkasan.

## 6. Dasbor

Dasbor merangkum:

- Sapaan berdasarkan waktu ("Selamat pagi/siang/malam") dan nama depan.
- Empat kartu: tugas terbuka, jatuh tempo hari ini, IP semester, rata-rata kuis.
- **Fokus terdekat**: lima tugas terbuka dengan tenggat terdekat beserta label tenggat dan prioritas.
- **Progres semester**: cincin persentase tugas selesai dan grafik tujuh hari terakhir dari
  `completed_at`.
- **Target semester**: target IP dari profil, IP saat ini, dan SKS ternilai.
- **Materi terbaru** dan **Latihan kuis** sebagai pintasan.

## 7. Galat dan umpan balik

| Kejadian | Yang dilihat pengguna |
| --- | --- |
| Validasi gagal | Kembali ke formulir, isian lama dipertahankan, pesan di bawah kolom terkait |
| Data milik orang lain atau tidak ada | Halaman 404 bergaya TaskFlow |
| Aksi berhasil | Toast di kanan bawah (5 detik) dari flash sesi |
| Sesi berakhir | Dialihkan ke `/masuk`, lalu kembali ke halaman yang dituju |
| Rute tidak dikenal | Halaman 404 |

Pesan galat validasi bawaan Laravel Rust berbahasa Inggris; label kolom dibuat berbahasa Indonesia
lewat `label = "..."` agar pesan tetap mudah dipahami.
