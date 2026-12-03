use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct AttemptAnswer {
    pub id: i64,
    pub attempt_id: i64,
    pub question_id: i64,
    pub selected_index: Option<i32>,
    pub is_correct: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
