# Arsitektur TaskFlow

Dokumen ini menjelaskan bagaimana aplikasi disusun: struktur folder, alur satu permintaan HTTP,
pola yang dipakai di handler, dan sistem desain antarmuka. Tujuannya agar perubahan berikutnya
tetap konsisten dengan keputusan yang sudah diambil.

## 1. Gambaran besar

TaskFlow adalah aplikasi monolit: satu biner Rust melayani halaman, aset, dan logika bisnis.
Tidak ada API JSON terpisah karena Inertia.js mengirim props langsung ke komponen React.

```
┌──────────────────────────────────────────────────────────────┐
│  Peramban                                                     │
│  React 19 + Inertia  →  satu komponen per halaman             │
└───────────────────────────┬──────────────────────────────────┘
                            │ GET/POST (HTML atau X-Inertia JSON)
┌───────────────────────────▼──────────────────────────────────┐
│  Biner Rust (Axum)                                            │
│                                                               │
│  routes/web.rs   → daftar rute + grup middleware              │
│  http/handlers   → validasi, query, keputusan                 │
│  models          → tabel & kolom (makro #[model])             │
│  services        → logika murni (nilai, tanggal)              │
│  inertia         → render halaman + props bersama             │
└───────────────────────────┬──────────────────────────────────┘
                            │ SQL (sqlx, driver MySQL/MariaDB)
┌───────────────────────────▼──────────────────────────────────┐
│  MariaDB 11.4 — basis data `taskflow`                         │
└──────────────────────────────────────────────────────────────┘
```

Kunjungan pertama memuat `resources/views/app.html` (dokumen HTML kosong + aset Vite).
Kunjungan berikutnya hanya bertukar JSON lewat header `X-Inertia`, sehingga React dapat
berpindah halaman tanpa memuat ulang dokumen.

## 2. Struktur folder

```
Task-Flow/
├── Cargo.toml                  # dependensi Rust, profil build
├── build.rs                    # migrasi di-embed ulang saat berkas migrasi berubah
├── package.json                # skrip frontend (dev, build, check)
├── vite.config.ts              # Vite + plugin Laravel + React
├── rustfmt.toml                # gaya format Rust
│
├── database/
│   ├── migrations/             # satu berkas per migrasi, urut berdasarkan nama
│   └── seeders/mod.rs          # data contoh (akun demo + isi semester)
│
├── src/
│   ├── main.rs                 # titik masuk: app::configure().run()
│   ├── app.rs                  # perakitan aplikasi (migrasi, auth, rute, middleware)
│   ├── lib.rs                  # deklarasi modul
│   ├── testing.rs              # aplikasi siap uji dengan basis data segar
│   │
│   ├── routes/
│   │   ├── mod.rs
│   │   └── web.rs              # semua rute web + fallback 404
│   │
│   ├── http/
│   │   ├── handlers/           # satu berkas per domain
│   │   │   ├── mod.rs          # helper bersama (tanggal, label tenggat, cek kepemilikan)
│   │   │   ├── auth.rs         # masuk, daftar, keluar
│   │   │   ├── dashboard.rs    # beranda publik + dasbor
│   │   │   ├── tasks.rs        # CRUD tugas + ubah status
│   │   │   ├── courses.rs      # CRUD mata kuliah
│   │   │   ├── grades.rs       # komponen nilai + ringkasan IP
│   │   │   ├── documents.rs    # unggah, unduh, hapus materi
│   │   │   ├── quizzes.rs      # kuis, soal, pengerjaan, hasil
│   │   │   └── profile.rs      # profil + ganti kata sandi
│   │   └── middleware/
│   │       └── handle_inertia_requests.rs  # props bersama
│   │
│   ├── models/                 # satu berkas per tabel
│   ├── services/
│   │   ├── calendar.rs         # aritmetika tanggal sipil
│   │   └── grades.rs           # skor akhir, IP, rencana target
│   └── ...
│
├── resources/
│   ├── css/app.css             # token desain + kelas komponen
│   ├── views/app.html          # dokumen akar Inertia
│   └── js/
│       ├── app.tsx             # createInertiaApp
│       ├── types.ts            # tipe props per halaman
│       ├── lib/                # format angka/tanggal, helper bersama
│       ├── components/         # AppShell, Logo, Field, TaskRow, …
│       └── pages/              # satu komponen per halaman Inertia
│
├── public/
│   ├── images/                 # logo-full, logo-mark, app-icon
│   ├── favicon.png
│   └── build/                  # hasil `npm run build` (tidak di-commit)
│
└── docs/                       # dokumentasi + tangkapan layar
```

## 3. Alur satu permintaan

Contoh: pengguna menekan **Simpan tugas** pada formulir tugas baru.

1. **Rute.** `POST /tugas` cocok dengan `tasks::store` di dalam grup `Authenticate`
   (`src/routes/web.rs`).
2. **Middleware.** Grup web menjalankan sesi, CSRF, dan `HandleInertiaRequests`. Middleware
   terakhir membagikan `auth.user`, `nav.openTasks`, dan `toast` ke setiap halaman.
3. **Ekstraktor.** `Authenticated<User>` mengambil pengguna dari guard sesi; `Valid<TaskForm>`
   mendekode isi formulir lalu menjalankan aturan validasi. Bila gagal, Laravel Rust otomatis
   mengembalikan pengguna ke formulir dengan pesan galat dan isian lama.
4. **Handler.** `store` memeriksa kepemilikan mata kuliah yang dipilih, menyusun nilai status
   dan progres, lalu memanggil `create!(Task { … })`.
5. **Model.** Makro `#[model]` memetakan struct ke tabel `tasks`; `create!` menyisipkan baris dan
   mengembalikan model lengkap dengan `id` dan timestamp.
6. **Respons.** Handler mengembalikan `Redirect::to("/tugas").with("toast", "…")`. Pesan toast
   masuk ke sesi, lalu dibaca middleware Inertia pada permintaan berikutnya.
7. **React.** Halaman `tasks/Index` menerima props baru dan merender ulang daftar tanpa memuat
   ulang dokumen.

## 4. Pola di handler

### 4.1 Bentuk masukan

Setiap formulir dideklarasikan sebagai struct dengan `#[laravel::input]`, yang sekaligus
menurunkan `Deserialize` dan `Validate`. Atribut tingkat struct menentukan siapa yang boleh
mengirim (`anyone`, `authenticated`, atau `authorize(...)`).

```rust
#[laravel::input]
#[validate(authenticated)]
pub struct TaskForm {
    #[validate(required, max_length(160), label = "judul")]
    pub title: String,
    #[validate(date, label = "tenggat")]
    pub due_date: Option<Date>,
    #[validate(required, one_of("low", "normal", "high", "urgent"), label = "prioritas")]
    pub priority: String,
}
```

Aturan memakai sintaks pemanggilan fungsi (`max_length(160)`), dan `label` membuat pesan galat
berbahasa Indonesia yang enak dibaca.

### 4.2 Penyaring lewat query string

Penyaring halaman daftar memakai struct `#[laravel::query]` agar nilai yang tidak valid jatuh ke
`None` alih-alih menghasilkan galat 400.

```rust
#[laravel::query]
pub struct TaskFilter {
    pub filter: Option<String>,
    pub course: Option<i64>,
    pub priority: Option<String>,
    pub q: Option<String>,
}

let filters: TaskFilter = request.query().await?;
```

### 4.3 Kepemilikan data

Route model binding (`task: Task`) mengambil baris berdasarkan `id` tanpa melihat pemiliknya.
Karena itu setiap handler memanggil `ensure_owner`:

```rust
pub fn ensure_owner(owner_id: i64, user_id: i64) -> laravel::Result<()> {
    if owner_id != user_id {
        return Err(laravel::abort(404));
    }
    Ok(())
}
```

Sengaja `404`, bukan `403`: penyerang tidak bisa membedakan "tidak ada" dari "milik orang lain".

### 4.4 Nilai kembalian

| Jenis handler | Tipe kembali |
| --- | --- |
| Halaman Inertia | `laravel::Result<Page>` atau `Page` bila tidak ada operasi gagal |
| Aksi formulir | `laravel::Result<Redirect>` |
| Unduhan berkas | `laravel::Result<FileResponse>` |

## 5. Logika bisnis di layanan

`src/services` tidak menyentuh database sama sekali, sehingga bisa diuji sebagai fungsi biasa.

### 5.1 Nilai (`grades.rs`)

- `letter_for(score)` dan `point_for(letter)` memakai satu tabel `SCALE` yang diurutkan dari
  ambang tertinggi.
- `CourseComputation::from_components` menghitung rata-rata berbobot hanya dari komponen yang
  sudah dinilai, lalu mencatat `remaining_weight` (bobot yang belum dinilai).
- `summarise` menghasilkan IP semester: jumlah (bobot mutu × SKS) dibagi SKS yang sudah dinilai.
- `plan_target` menghitung bobot mutu rata-rata yang dibutuhkan pada SKS tersisa dan menandai
  target sebagai tidak mungkin bila angkanya melebihi 4,00.

### 5.2 Tanggal (`calendar.rs`)

Tipe `Civil` menyimpan tahun, bulan, dan hari, dengan aritmetika sendiri (algoritma hari epoch
Howard Hinnant). Ini membuat perhitungan "3 hari lagi" dan "lewat 1 hari" tidak bergantung pada
zona waktu server, dan bisa diuji tanpa database.

## 6. Props dan tipe

Props dikirim dengan makro `props!`, dan bentuknya sengaja mengikuti kebutuhan komponen:

- Nilai skalar dan objek kecil memakai `serde_json::json!` agar nama kolom di frontend bisa
  camelCase tanpa menambah struct per halaman.
- Struktur yang sudah punya `Serialize` (mis. `CourseComputation`, `SemesterSummary`) dikirim
  apa adanya, sehingga frontend memakai nama snake_case untuk bagian itu.
- `resources/js/types.ts` adalah rujukan tunggal tipe props; bila props berubah, ubah tipe di
  sana agar `npm run types:check` menangkap ketidakcocokan.

## 7. Sistem desain

Token dan kelas komponen didefinisikan di `resources/css/app.css` memakai `@theme` Tailwind 4.

| Kelompok | Nilai |
| --- | --- |
| Warna kertas | `--color-paper: #f4f6f9` |
| Tinta | `ink-950 #061326` → `ink-400 #8492a6` |
| Merek | `--color-brand: #0b63f6` |
| Radius | 12–20 px (kartu 16 px) |
| Bayangan | `shadow-card` (halus), `shadow-pop` (melayang) |
| Font | Plus Jakarta Sans (teks), Newsreader (judul) |

Kelas komponen yang dipakai ulang: `.surface`, `.surface-flat`, `.btn` (+ `-primary`,
`-secondary`, `-ghost`, `-danger`, `-sm`, `-icon`), `.field`, `.field-label`, `.field-error`,
`.badge` (+ varian warna), `.nav-link`, `.task-row`, `.track`, `.eyebrow`, `.section-title`.

Aturan praktis:

1. Jangan menulis warna hex langsung di komponen React; pakai token (`text-ink-500`, `bg-brand`).
2. Ikon selalu dari `lucide-react` dengan ukuran `size-3.5` sampai `size-5`.
3. Angka yang bisa berubah memakai kelas `tnum` agar lebarnya stabil.
4. Setiap halaman privat memakai `AppShell`; halaman tamu memakai `AuthLayout` atau tata letak
   pemasaran sendiri.

## 8. Keputusan dan alasannya

| Keputusan | Alasan |
| --- | --- |
| Inertia, bukan API + SPA terpisah | Satu bahasa untuk rute dan data; tidak ada kontrak API ganda yang harus dijaga |
| Logika nilai di Rust, bukan di React | Angka yang sama dipakai dasbor, halaman nilai, dan rencana target; satu implementasi saja |
| `json!` untuk props kecil | Mengurangi struct satu-pakai, tetapi tetap eksplisit di satu tempat |
| `Civil` buatan sendiri | Aritmetika tanggal yang dapat diuji dan bebas zona waktu |
| `404` untuk data orang lain | Tidak membocorkan keberadaan data |
| MariaDB 11.4 | `INSERT … RETURNING` yang dipakai Laravel Rust butuh MariaDB ≥ 10.5 |
