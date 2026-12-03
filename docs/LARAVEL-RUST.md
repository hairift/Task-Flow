# Catatan Laravel Rust

Catatan ini merangkum hal-hal yang perlu diingat saat mengembangkan atau memperbarui TaskFlow.
Isinya bukan tutorial umum, melainkan **API yang benar-benar dipakai proyek ini** beserta jebakan
yang sempat ditemui. Simpan berkas ini tetap dekat saat menyentuh `src/`.

Versi yang dipakai: `laravel-rust = "0.1.5"` (fitur `database-mysql`), Rust edition 2024.

---

## 1. Versi dan pembaruan

```toml
[dependencies]
laravel-rust = { version = "0.1.5", features = ["database-mysql"] }
```

- Framework masih **0.x**: API bisa berubah pada versi minor. Sebelum menaikkan versi, baca
  `CHANGELOG`/`docs` di repositori `laravel/rust-framework` dan jalankan ulang `cargo test`.
- Setelah mengubah `Cargo.toml`, selalu jalankan `cargo build` penuh — perubahan besar biasanya
  muncul sebagai galat trait (`Handler`, `ValidatesRequest`, `FillValue`), bukan sebagai pesan
  "method not found".
- Sumber kebenaran tercepat saat ragu: kode crate di
  `~/.cargo/registry/src/*/laravel-rust-http-0.1.5/src/`. Dokumentasi komentar di sana lebih
  akurat daripada contoh di blog.

## 2. Merakit aplikasi

```rust
Application::configure()
    .with_migrations(laravel::db::migrations!("database/migrations"))
    .with_auth(|auth, _| { auth.session::<model::Users<User>>(); })
    .with_routing(|routing, _| { routing.web(routes::web::routes).health("/up"); })
    .with_middleware(|middleware, _| {
        middleware.web(|web| { web.append(inertia::middleware(HandleInertiaRequests)); });
    })
```

- `with_migrations!` menerima **folder**; `build.rs` menambahkan `rerun-if-changed` agar migrasi
  baru ikut ter-embed.
- Urutan grup middleware penting: Inertia harus berjalan setelah sesi, karena middleware ini
  membaca flash `toast` dari sesi.

## 3. Handler

| Kebutuhan | Tanda tangan |
| --- | --- |
| Halaman Inertia | `async fn x() -> Page` atau `async fn x() -> laravel::Result<Page>` |
| Aksi formulir | `async fn x(...) -> laravel::Result<Redirect>` |
| Unduhan | `async fn x(...) -> laravel::Result<FileResponse>` |

**Jangan** memakai `laravel::inertia::Response` — tipe itu tidak ada. `inertia::render(...)`
mengembalikan `Page`, yang sudah mengimplementasikan `IntoResponse`.

```rust
Ok(inertia::render("tasks/Index", props! { tasks, counts }))
```

- Ekstraktor `Valid<T>` **wajib menjadi argumen terakhir**, karena ia membaca body permintaan.
  Bila diletakkan sebelum `Request` atau model, muncul galat "not a handler".
- `Authenticated<User>` melakukan deref ke `User`, jadi `user.id` langsung bisa dipakai.
- Model sebagai argumen (`task: Task`) melakukan route model binding berdasarkan nama parameter
  rute (`{task}`). Kepemilikan **tidak** diperiksa otomatis — panggil `ensure_owner`.

## 4. Input dan validasi

Gunakan `#[laravel::input]` (bukan `#[laravel::form]`, yang tidak ada). Atribut ini menurunkan
`Deserialize` + `Validate`.

```rust
#[laravel::input]
#[validate(authenticated)]           // atau `anyone`, atau `authorize(Policy::method)`
pub struct TaskForm {
    #[validate(required, max_length(160), label = "judul")]
    pub title: String,
    #[validate(one_of("todo", "doing", "done"), label = "status")]
    pub status: Option<String>,
    #[validate(min_value(0), max_value(100), label = "progres")]
    pub progress: Option<i32>,
}
```

Aturan penting:

- Sintaks aturan memakai **kurung**, bukan `=`: `max_length(160)`, bukan `max_length = 160`.
- Tanpa salah satu dari `anyone` / `authenticated` / `authorize(...)` di tingkat struct, tipe
  tidak mengimplementasikan `ValidatesRequest` dan handler tidak bisa dipakai.
- `label = "..."` memperbaiki pesan galat; pesan bawaannya berbahasa Inggris.
- `confirmed` membutuhkan field `*_confirmation`; `current_password` membaca guard sesi.
- Untuk query string, pakai `#[laravel::query]` + `request.query().await?`. Struct ini bersifat
  lenient: nilai kosong/tidak valid pada field `Option` menjadi `None`, bukan galat 400.
- Galat validasi kustom di dalam handler: `invalid!(field => "pesan");` (langsung `return Err`).

## 5. Model dan query

```rust
#[model]
pub struct Task {
    pub id: i64,
    pub user_id: i64,
    pub course_id: Option<i64>,
    pub title: String,
    pub due_date: Option<laravel::time::civil::Date>,
    pub priority: TaskPriority,
    #[default] pub status: TaskStatus,
    pub created_at: laravel::time::Timestamp,
    pub updated_at: laravel::time::Timestamp,
}
```

- Enum kolom: `#[derive(Serialize, Deserialize, laravel::Enum)]` + `#[serde(rename_all = "snake_case")]`.
  **Bukan** `laravel::db::Enum` — jalur itu tidak ada, dan galatnya menyesatkan (muncul sebagai
  "column can't be compared with …").
- `#[default]` menandai kolom yang punya nilai bawaan sehingga tidak wajib diisi saat `create!`.
- Query: `Task::query().filter(Task::user_id.eq(id) & Task::status.ne(TaskStatus::Done)).order_by(Task::due_date).get().await?`.
  - Gabungkan kondisi dengan `&` (AND) dan `|` (OR), lalu `condition &= …` untuk menambah.
  - Tipe kondisi: `laravel::db::Condition`.
  - Pencarian teks: `Task::title.contains("kata")`.
  - `is_in(vec)`, `is_null()`, `desc()` tersedia.
- Tulis data: `create!(Model { … }).await?` dan `update!(model { … }).await?`.
  - Kolom `PasswordHash` menerima `&Password`; kolom `Timestamp` menerima `laravel::now()`
    (ZonedDateTime) **hanya** lewat makro. Di luar makro, konversi manual:
    `laravel::now().timestamp()`.
  - `update!(model { … })` memutasi instance yang diberikan.
- Ambil satu baris: `Model::find(id).await?` (Option), `Model::find_or_fail(id).await?` (404).
- Hapus: `model.delete().await?`.

## 6. Autentikasi

```rust
auth.attempt(&form.email, &form.password).remember(form.remember).await?;
auth.login(&user).await?;
auth.logout().await?;
auth.update_password(&form.password).await?;
let signed_in = auth.check().await?;       // async, jangan lupa .await
```

- Halaman login ditandai `#[laravel::auth::page(login)]`, halaman setelah masuk
  `#[laravel::auth::page(home)]`. Middleware `Authenticate` dan `RedirectIfAuthenticated`
  memakai penanda ini untuk mengarahkan pengguna.
- Setelah login: `Redirect::intended(handler, ())` agar pengguna kembali ke halaman semula.

## 7. Inertia

- Props: `props! { kunci => nilai, variabel }`. Nilai harus `Serialize`; **future tidak bisa**
  dikirim langsung (`.await` dulu). Shorthand `variabel` meminjam nilainya.
- Props bersama ada di `HandleInertiaRequests::share`, dan `error_page()` mengembalikan nama
  komponen halaman galat (`"Error"`).
- `config.encrypt_history(true)` mencegah halaman privat muncul lagi lewat tombol kembali setelah
  keluar.
- Flash pesan: `Redirect::to("/x").with("toast", "…")`, lalu dibaca di middleware dengan
  `request.session()?.get::<String>("toast")`.
- `inertia.clear_history()` mengembalikan `Result<()>`.

## 8. Berkas

```rust
let path = form.file.store(format!("materi/{}", user.id)).await?;  // nama acak
storage::download(&document.path)?.name(&document.original_name)   // sinkron, bukan async
storage::delete(&document.path).await?;
```

- `storage::download` **tidak** async dan mengembalikan `Result<FileResponse>`; bungkus dengan
  `Ok(...)` bila handler mengembalikan `laravel::Result<FileResponse>`.
- Berkas disimpan di disk `local` (`storage/app/private`), tidak dapat diakses langsung dari
  peramban — semua unduhan lewat handler yang memeriksa kepemilikan.

## 9. Basis data

- MariaDB **10.5+** wajib. Laravel Rust memakai `INSERT … RETURNING` untuk membaca baris yang
  baru dibuat; MariaDB 10.4 (XAMPP lama) akan gagal pada setiap `create!`.
- URL koneksi: `mariadb://user:pass@127.0.0.1:3307/taskflow`, dengan `DB_CONNECTION=mariadb`
  dan fitur `database-mysql` aktif.
- Skema: `table.foreign_id("course_id").nullable().references("courses").null_on_delete();`
  — `null_on_delete()` ada di `ForeignKeyDefinition`, jadi `references(...)` harus dipanggil
  lebih dulu.
- Perintah: `migrate`, `migrate:fresh`, `migrate:status`, `db:seed`, `key:generate`, `serve`.

## 10. Daftar galat yang pernah muncul

| Gejala | Penyebab | Perbaikan |
| --- | --- | --- |
| `no Response in inertia` | mengira `inertia::render` mengembalikan `Response` | kembalikan `Page` |
| `cannot find form in laravel` | memakai `#[laravel::form]` | ganti `#[laravel::input]` |
| `cannot find attribute validate` | atribut `#[validate]` tidak dikenali karena `form` gagal | sama seperti di atas |
| `doesn't implement ValidatesRequest` | struct tidak menyatakan `anyone`/`authenticated` | tambahkan `#[validate(authenticated)]` di atas struct |
| `cannot find Enum in db` | jalur derive salah | `laravel::Enum` |
| `column can't be compared with TaskStatus` | derive enum gagal karena jalur salah | perbaiki derive, galat hilang sendiri |
| `not a handler` pada route | `Valid<T>` bukan argumen terakhir | pindahkan ke akhir |
| `expected Timestamp, found ZonedDateTime` | memakai `laravel::now()` di luar makro | `laravel::now().timestamp()` |
| `method takes 0 arguments` pada `request.query` | `Request::query` adalah ekstraktor struct | pakai `#[laravel::query]` + `request.query().await?` |
| `null_on_delete` tidak ditemukan | dipanggil pada `ColumnDefinition` | panggil `references("tabel")` dulu |
| `create!` gagal saat runtime di MariaDB | server 10.4 | pakai MariaDB 10.5+ |

## 11. Konvensi proyek ini

- Komentar ditulis dalam bahasa Indonesia, hanya pada bagian yang menjelaskan **mengapa**, bukan
  mengulang isi kode.
- Nama rute dan URL memakai bahasa Indonesia (`/tugas`, `/mata-kuliah`, `/nilai`, `/materi`,
  `/kuis`), sedangkan nama kolom dan tipe tetap bahasa Inggris.
- Setiap query difilter `user_id`; setiap akses model memanggil `ensure_owner` yang menghasilkan
  404.
- Perhitungan nilai dan tanggal tidak boleh masuk ke handler: taruh di `src/services` agar dapat
  diuji.
