use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct Course {
    pub id: i64,
    pub user_id: i64,
    pub name: String,
    pub code: Option<String>,
    pub credits: i32,
    pub lecturer: Option<String>,
    pub room: Option<String>,
    pub semester: i32,
    pub note: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
