use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Document {
    pub id: i64,
    pub user_id: i64,
    pub course_id: Option<i64>,
    pub title: String,
    pub description: Option<String>,
    pub path: String,
    pub original_name: String,
    pub mime: Option<String>,
    pub size: i64,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Document {
    /// Jenis berkas untuk memilih ikon di antarmuka.
    pub fn kind(&self) -> &'static str {
        let name = self.original_name.to_lowercase();

        if name.ends_with(".pdf") {
            "pdf"
        } else if [".png", ".jpg", ".jpeg", ".webp", ".gif"]
            .iter()
            .any(|ext| name.ends_with(ext))
        {
            "image"
        } else if [".xls", ".xlsx", ".csv"].iter().any(|ext| name.ends_with(ext)) {
            "sheet"
        } else if [".ppt", ".pptx"].iter().any(|ext| name.ends_with(ext)) {
            "slide"
        } else if [".doc", ".docx"].iter().any(|ext| name.ends_with(ext)) {
            "document"
        } else {
            "file"
        }
    }

    /// Berkas yang bisa ditampilkan langsung di peramban tanpa diunduh.
    pub fn previewable(&self) -> bool {
        matches!(self.kind(), "pdf" | "image" | "sheet") || {
            let name = self.original_name.to_lowercase();

            name.ends_with(".txt") || name.ends_with(".csv")
        }
    }

    /// Tipe konten saat berkas disajikan untuk pratinjau.
    ///
    /// Sebagian peramban mengirim tipe generik saat mengunggah, jadi ekstensi
    /// dipakai sebagai cadangan agar berkas tetap tampil, bukan terunduh.
    pub fn preview_mime(&self) -> String {
        let name = self.original_name.to_lowercase();

        let fallback = if name.ends_with(".pdf") {
            "application/pdf"
        } else if name.ends_with(".png") {
            "image/png"
        } else if name.ends_with(".jpg") || name.ends_with(".jpeg") {
            "image/jpeg"
        } else if name.ends_with(".webp") {
            "image/webp"
        } else if name.ends_with(".gif") {
            "image/gif"
        } else if name.ends_with(".txt") {
            "text/plain; charset=utf-8"
        } else if name.ends_with(".csv") {
            "text/csv; charset=utf-8"
        } else {
            "application/octet-stream"
        };

        match self.mime.as_deref() {
            Some(mime) if !mime.is_empty() && mime != "application/octet-stream" => mime.to_owned(),
            _ => fallback.to_owned(),
        }
    }

    /// Ukuran berkas dalam satuan yang mudah dibaca.
    pub fn human_size(&self) -> String {
        const KB: f64 = 1024.0;

        let size = self.size as f64;

        if size < KB {
            format!("{} B", self.size)
        } else if size < KB * KB {
            format!("{:.0} KB", size / KB)
        } else {
            format!("{:.1} MB", size / (KB * KB))
        }
    }
}
