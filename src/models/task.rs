use laravel::model::model;
use laravel::time::{Timestamp, civil::Date};
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, laravel::Enum)]
#[serde(rename_all = "snake_case")]
pub enum TaskPriority {
    Low,
    Normal,
    High,
    Urgent,
}

impl TaskPriority {
    pub fn label(self) -> &'static str {
        match self {
            Self::Low => "Rendah",
            Self::Normal => "Normal",
            Self::High => "Tinggi",
            Self::Urgent => "Mendesak",
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, Serialize, Deserialize, laravel::Enum)]
#[serde(rename_all = "snake_case")]
pub enum TaskStatus {
    Todo,
    Doing,
    Done,
}

impl TaskStatus {
    pub fn label(self) -> &'static str {
        match self {
            Self::Todo => "Belum mulai",
            Self::Doing => "Dikerjakan",
            Self::Done => "Selesai",
        }
    }
}

#[model]
pub struct Task {
    pub id: i64,
    pub user_id: i64,
    pub course_id: Option<i64>,
    pub title: String,
    pub notes: Option<String>,
    pub due_date: Option<Date>,
    pub priority: TaskPriority,
    #[default]
    pub status: TaskStatus,
    #[default]
    pub progress: i32,
    pub completed_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

impl Task {
    pub fn is_open(&self) -> bool {
        self.status != TaskStatus::Done
    }
}
