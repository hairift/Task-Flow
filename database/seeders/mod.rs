use laravel::db::seeder;
use laravel::model::create;
use laravel::storage;
use laravel::time::civil::Date;
use serde_json::json;

use crate::models::{
    Course, Document, GradeComponent, GradeKind, Question, Quiz, Task, TaskPriority, TaskStatus, User,
};
use crate::services::calendar::Civil;

/// Data contoh supaya aplikasi langsung terasa hidup saat pertama dibuka.
///
/// Akun demo: `arif@taskflow.test` / `password`.
#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    let user = create!(User {
        name: "Arif Triyana",
        email: "arif@taskflow.test",
        password: "password",
        semester: 5,
        study_program: "Teknik Informatika",
        target_gpa: 3.75,
    })
    .await?;

    let courses = seed_courses(&user).await?;

    seed_grades(&courses).await?;
    seed_tasks(&user, &courses).await?;
    seed_documents(&user, &courses).await?;
    seed_quizzes(&user, &courses).await?;

    Ok(())
}

fn date_in(days: i64) -> Date {
    let today = Civil::parse(&laravel::time::today().to_string());
    let target = today.add_days(days);

    Date::strptime("%Y-%m-%d", target.iso()).unwrap_or_else(|_| laravel::time::today())
}

async fn seed_courses(user: &User) -> laravel::Result<Vec<Course>> {
    let rows = [
        (
            "Pemrograman Web Lanjut",
            "IF3221",
            3,
            "Dr. Ratna Wulandari",
            "Lab 3",
            5,
        ),
        (
            "Basis Data Terdistribusi",
            "IF3232",
            3,
            "Agus Setiawan, M.Kom.",
            "Ruang 2.4",
            5,
        ),
        (
            "Analisis dan Desain Perangkat Lunak",
            "IF3111",
            3,
            "Dr. Sinta Maharani",
            "Ruang 1.2",
            5,
        ),
        (
            "Jaringan Komputer",
            "IF3141",
            2,
            "Bayu Prakoso, M.T.",
            "Lab Jaringan",
            5,
        ),
        (
            "Kecerdasan Buatan",
            "IF3271",
            3,
            "Dr. Hendra Kusuma",
            "Ruang 3.1",
            5,
        ),
    ];

    let mut courses = Vec::new();

    for (name, code, credits, lecturer, room, semester) in rows {
        courses.push(
            create!(Course {
                user_id: user.id,
                name,
                code,
                credits,
                lecturer,
                room,
                semester,
                note: None,
            })
            .await?,
        );
    }

    Ok(courses)
}

async fn seed_grades(courses: &[Course]) -> laravel::Result<()> {
    let plan: [(usize, &str, GradeKind, i32, Option<f64>); 16] = [
        (0, "Tugas 1", GradeKind::Assignment, 15, Some(88.0)),
        (0, "Tugas 2", GradeKind::Assignment, 15, Some(92.0)),
        (0, "Kuis", GradeKind::Quiz, 10, Some(85.0)),
        (0, "UTS", GradeKind::Midterm, 25, Some(90.0)),
        (0, "UAS", GradeKind::Final, 35, None),
        (1, "Tugas", GradeKind::Assignment, 20, Some(80.0)),
        (1, "Kuis", GradeKind::Quiz, 15, Some(75.0)),
        (1, "UTS", GradeKind::Midterm, 25, Some(78.0)),
        (1, "UAS", GradeKind::Final, 40, None),
        (2, "Tugas Kelompok", GradeKind::Assignment, 25, Some(95.0)),
        (2, "UTS", GradeKind::Midterm, 30, Some(88.0)),
        (2, "UAS", GradeKind::Final, 45, None),
        (3, "Praktikum", GradeKind::Practicum, 30, Some(86.0)),
        (3, "UTS", GradeKind::Midterm, 30, Some(82.0)),
        (3, "UAS", GradeKind::Final, 40, None),
        (4, "Proyek", GradeKind::Assignment, 40, Some(89.0)),
    ];

    for (index, name, kind, weight, score) in plan {
        create!(GradeComponent {
            course_id: courses[index].id,
            name,
            kind,
            weight,
            score,
        })
        .await?;
    }

    Ok(())
}

async fn seed_tasks(user: &User, courses: &[Course]) -> laravel::Result<()> {
    let rows: [(usize, &str, i64, TaskPriority, TaskStatus, i32); 11] = [
        (
            0,
            "Menyelesaikan fitur autentikasi proyek akhir",
            1,
            TaskPriority::Urgent,
            TaskStatus::Doing,
            60,
        ),
        (
            2,
            "Menyusun dokumen SRS revisi kedua",
            2,
            TaskPriority::High,
            TaskStatus::Doing,
            35,
        ),
        (
            1,
            "Latihan query distribusi dan sharding",
            3,
            TaskPriority::Normal,
            TaskStatus::Todo,
            0,
        ),
        (
            4,
            "Membaca jurnal tentang reinforcement learning",
            4,
            TaskPriority::Low,
            TaskStatus::Todo,
            0,
        ),
        (
            3,
            "Laporan praktikum subnetting",
            6,
            TaskPriority::High,
            TaskStatus::Todo,
            0,
        ),
        (
            0,
            "Review kode teman kelompok",
            8,
            TaskPriority::Normal,
            TaskStatus::Todo,
            0,
        ),
        (
            1,
            "Kuis mendadak normalisasi",
            -1,
            TaskPriority::Urgent,
            TaskStatus::Todo,
            10,
        ),
        (
            2,
            "Presentasi desain arsitektur",
            10,
            TaskPriority::High,
            TaskStatus::Todo,
            0,
        ),
        (
            0,
            "Setup repositori dan CI",
            -3,
            TaskPriority::Normal,
            TaskStatus::Done,
            100,
        ),
        (
            4,
            "Tugas pencarian heuristik",
            -5,
            TaskPriority::High,
            TaskStatus::Done,
            100,
        ),
        (
            3,
            "Konfigurasi VLAN di lab",
            -6,
            TaskPriority::Normal,
            TaskStatus::Done,
            100,
        ),
    ];

    for (index, title, due, priority, status, progress) in rows {
        let completed_at = if status == TaskStatus::Done {
            Some(laravel::now())
        } else {
            None
        };

        create!(Task {
            user_id: user.id,
            course_id: courses[index].id,
            title,
            notes: None,
            due_date: date_in(due),
            priority,
            status,
            progress,
            completed_at,
        })
        .await?;
    }

    Ok(())
}

async fn seed_documents(user: &User, courses: &[Course]) -> laravel::Result<()> {
    let files = [
        (
            0,
            "Ringkasan Arsitektur MVC",
            "Catatan kuliah pertemuan 9 tentang pemisahan tanggung jawab pada aplikasi web.",
            "ringkasan-arsitektur-mvc.txt",
            "Ringkasan Arsitektur MVC\n\nModel menyimpan data, View menampilkan, Controller mengatur alur.\n",
        ),
        (
            1,
            "Cheat Sheet Normalisasi",
            "Panduan singkat 1NF sampai BCNF beserta contoh tabel.",
            "cheat-sheet-normalisasi.txt",
            "Normalisasi\n\n1NF: nilai atomik\n2NF: hilangkan ketergantungan parsial\n3NF: hilangkan ketergantungan transitif\nBCNF: setiap determinan adalah kunci kandidat\n",
        ),
    ];

    for (index, title, description, name, body) in files {
        let path = format!("materi/{}/{}", user.id, name);

        storage::put(&path, body).await?;

        create!(Document {
            user_id: user.id,
            course_id: courses[index].id,
            title,
            description,
            path,
            original_name: name,
            mime: Some("text/plain".to_owned()),
            size: body.len() as i64,
        })
        .await?;
    }

    Ok(())
}

async fn seed_quizzes(user: &User, courses: &[Course]) -> laravel::Result<()> {
    let web = create!(Quiz {
        user_id: user.id,
        course_id: courses[0].id,
        document_id: None,
        title: "Dasar Routing dan Middleware",
        description: "Latihan singkat sebelum UAS Pemrograman Web Lanjut.",
    })
    .await?;

    let questions = [
        (
            "Apa fungsi utama middleware pada aplikasi web?",
            [
                "Menyimpan data ke basis data",
                "Menangani permintaan sebelum mencapai handler",
                "Menggambar antarmuka",
                "Menjalankan migrasi",
            ],
            1,
            "Middleware memeriksa atau mengubah permintaan sebelum diteruskan ke handler.",
        ),
        (
            "Metode HTTP mana yang paling tepat untuk membuat data baru?",
            ["GET", "POST", "HEAD", "OPTIONS"],
            1,
            "POST mengirim data baru ke server dan tidak idempoten.",
        ),
        (
            "Apa tujuan utama migrasi basis data?",
            [
                "Mempercepat query",
                "Mencatat versi skema",
                "Menghapus indeks",
                "Mengenkripsi tabel",
            ],
            1,
            "Migrasi menyimpan riwayat perubahan skema agar bisa dijalankan berurutan.",
        ),
        (
            "Status HTTP untuk permintaan yang berhasil dibuat adalah?",
            ["200", "201", "301", "404"],
            1,
            "201 Created menandakan sumber daya baru berhasil dibuat.",
        ),
    ];

    for (position, (prompt, options, correct, explanation)) in questions.iter().enumerate() {
        create!(Question {
            quiz_id: web.id,
            prompt: *prompt,
            options: json!(options),
            correct_index: *correct,
            explanation: *explanation,
            position: position as i32,
        })
        .await?;
    }

    let database = create!(Quiz {
        user_id: user.id,
        course_id: courses[1].id,
        document_id: None,
        title: "Normalisasi dan Kunci",
        description: "Uji pemahaman bentuk normal dan kunci kandidat.",
    })
    .await?;

    let questions = [
        (
            "Bentuk normal yang menghilangkan ketergantungan transitif adalah?",
            ["1NF", "2NF", "3NF", "BCNF"],
            2,
            "3NF memastikan atribut non-kunci tidak bergantung pada atribut non-kunci lain.",
        ),
        (
            "Kunci kandidat yang dipilih sebagai kunci utama disebut?",
            ["Foreign key", "Primary key", "Super key", "Composite key"],
            1,
            "Primary key adalah kunci kandidat yang dipilih untuk mengidentifikasi baris.",
        ),
        (
            "Tabel dengan nilai kolom berupa daftar dalam satu sel melanggar?",
            ["1NF", "2NF", "3NF", "4NF"],
            0,
            "1NF menuntut setiap nilai bersifat atomik.",
        ),
    ];

    for (position, (prompt, options, correct, explanation)) in questions.iter().enumerate() {
        create!(Question {
            quiz_id: database.id,
            prompt: *prompt,
            options: json!(options),
            correct_index: *correct,
            explanation: *explanation,
            position: position as i32,
        })
        .await?;
    }

    Ok(())
}
