use laravel::model::model;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, laravel::Enum)]
#[serde(rename_all = "snake_case")]
pub enum GradeKind {
    Assignment,
    Quiz,
    Midterm,
    Final,
    Practicum,
    Other,
}

impl GradeKind {
    pub fn label(self) -> &'static str {
        match self {
            Self::Assignment => "Tugas",
            Self::Quiz => "Kuis",
            Self::Midterm => "UTS",
            Self::Final => "UAS",
            Self::Practicum => "Praktikum",
            Self::Other => "Lainnya",
        }
    }

    /// Membaca jenis dari nilai formulir.
    pub fn from_slug(slug: &str) -> Option<Self> {
        match slug {
            "assignment" => Some(Self::Assignment),
            "quiz" => Some(Self::Quiz),
            "midterm" => Some(Self::Midterm),
            "final" => Some(Self::Final),
            "practicum" => Some(Self::Practicum),
            "other" => Some(Self::Other),
            _ => None,
        }
    }
}

#[model]
pub struct GradeComponent {
    pub id: i64,
    pub course_id: i64,
    pub name: String,
    pub kind: GradeKind,
    pub weight: i32,
    pub score: Option<f64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
