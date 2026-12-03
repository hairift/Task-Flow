use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Question {
    pub id: i64,
    pub quiz_id: i64,
    pub prompt: String,
    pub options: serde_json::Value,
    pub correct_index: i32,
    pub explanation: Option<String>,
    pub position: i32,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Question {
    /// Pilihan jawaban sebagai daftar teks.
    pub fn choices(&self) -> Vec<String> {
        self.options
            .as_array()
            .map(|items| {
                items
                    .iter()
                    .map(|item| item.as_str().unwrap_or_default().to_owned())
                    .collect()
            })
            .unwrap_or_default()
    }
}
