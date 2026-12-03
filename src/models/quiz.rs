use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Quiz {
    pub id: i64,
    pub user_id: i64,
    pub course_id: Option<i64>,
    pub document_id: Option<i64>,
    pub title: String,
    pub description: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
