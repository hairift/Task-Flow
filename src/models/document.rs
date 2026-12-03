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
