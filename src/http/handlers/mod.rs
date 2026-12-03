pub mod auth;
pub mod courses;
pub mod dashboard;
pub mod documents;
pub mod grades;
pub mod profile;
pub mod quizzes;
pub mod tasks;

use laravel::time::civil::Date;

use crate::services::calendar::Civil;

/// Tanggal hari ini menurut kalender aplikasi.
pub fn today() -> Civil {
    Civil::parse(&laravel::time::today().to_string())
}

/// Mengambil bagian tanggal dari timestamp RFC 3339.
pub fn civil_from_timestamp(raw: &str) -> Civil {
    Civil::parse(&raw[..10.min(raw.len())])
}

/// Mengubah tipe tanggal framework menjadi tanggal sipil.
pub fn civil(date: Date) -> Civil {
    Civil::parse(&date.to_string())
}

/// Selisih hari terhadap hari ini. Negatif berarti sudah lewat.
pub fn days_from_today(date: Date) -> i64 {
    today().days_until(civil(date))
}

/// Label tenggat yang ramah dibaca.
pub fn due_label(date: Date) -> String {
    match days_from_today(date) {
        0 => "Hari ini".to_owned(),
        1 => "Besok".to_owned(),
        days if days < 0 => format!("Lewat {} hari", -days),
        days if days <= 7 => format!("{days} hari lagi"),
        _ => civil(date).long(),
    }
}

/// Menolak akses ke data milik pengguna lain tanpa membocorkan keberadaannya.
pub fn ensure_owner(owner_id: i64, user_id: i64) -> laravel::Result<()> {
    if owner_id != user_id {
        return Err(laravel::abort(404));
    }

    Ok(())
}
