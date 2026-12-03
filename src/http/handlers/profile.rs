use laravel::auth::{Auth, Authenticated};
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use laravel::validation::Valid;
use serde_json::json;

use crate::models::{Course, Document, Quiz, Task, User};

use super::civil_from_timestamp;

#[laravel::input]
#[validate(authenticated)]
pub struct ProfileForm {
    #[validate(required, max_length(80), label = "nama")]
    pub name: String,
    #[validate(required, min_value(1), max_value(14), label = "semester")]
    pub semester: i32,
    #[validate(max_length(120), label = "program studi")]
    pub study_program: Option<String>,
    #[validate(min_value(0.0), max_value(4.0), label = "target IP")]
    pub target_gpa: Option<f64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct PasswordForm {
    #[validate(required, current_password, label = "kata sandi saat ini")]
    pub current_password: Password,
    #[validate(required, min_length(8), confirmed, label = "kata sandi baru")]
    pub password: Password,
}

pub async fn edit(user: Authenticated<User>) -> laravel::Result<Page> {
    let course_count = Course::query()
        .filter(Course::user_id.eq(user.id))
        .count()
        .await?;
    let task_count = Task::query().filter(Task::user_id.eq(user.id)).count().await?;
    let document_count = Document::query()
        .filter(Document::user_id.eq(user.id))
        .count()
        .await?;
    let quiz_count = Quiz::query().filter(Quiz::user_id.eq(user.id)).count().await?;

    Ok(inertia::render(
        "profile/Edit",
        props! {
            profile => json!({
                "name": user.name,
                "email": user.email,
                "semester": user.semester,
                "studyProgram": user.study_program,
                "targetGpa": user.target_gpa,
                "initials": user.initials(),
                "memberSince": civil_from_timestamp(&user.created_at.to_string()).long(),
            }),
            stats => json!({
                "courses": course_count,
                "tasks": task_count,
                "documents": document_count,
                "quizzes": quiz_count,
            }),
        },
    ))
}

pub async fn update(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<ProfileForm>,
) -> laravel::Result<Redirect> {
    update!(user {
        name: &form.name,
        semester: form.semester,
        study_program: form.study_program,
        target_gpa: form.target_gpa,
    })
    .await?;

    Ok(Redirect::back().with("toast", "Profil diperbarui."))
}

pub async fn update_password(
    auth: Auth<User>,
    Valid(form): Valid<PasswordForm>,
) -> laravel::Result<Redirect> {
    auth.update_password(&form.password).await?;

    Ok(Redirect::back().with("toast", "Kata sandi diperbarui. Perangkat lain otomatis keluar."))
}
