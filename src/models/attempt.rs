use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Attempt {
    pub id: i64,
    pub quiz_id: i64,
    pub user_id: i64,
    pub correct_count: i32,
    pub total_count: i32,
    pub score: f64,
    pub completed_at: Timestamp,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
