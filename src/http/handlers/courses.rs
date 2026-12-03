use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::Valid;
use serde_json::json;

use crate::models::{Course, Document, GradeComponent, Quiz, Task, User};
use crate::services::grades::CourseComputation;

use super::ensure_owner;
use super::tasks::payload as task_payload;

#[laravel::input]
#[validate(authenticated)]
pub struct CourseForm {
    #[validate(required, max_length(120), label = "nama mata kuliah")]
    pub name: String,
    #[validate(max_length(20), label = "kode")]
    pub code: Option<String>,
    #[validate(required, min_value(1), max_value(8), label = "SKS")]
    pub credits: i32,
    #[validate(max_length(120), label = "dosen")]
    pub lecturer: Option<String>,
    #[validate(max_length(60), label = "ruang")]
    pub room: Option<String>,
    #[validate(required, min_value(1), max_value(14), label = "semester")]
    pub semester: i32,
    #[validate(max_length(1000), label = "catatan")]
    pub note: Option<String>,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let courses = Course::query()
        .filter(Course::user_id.eq(user.id))
        .order_by(Course::semester)
        .order_by(Course::name)
        .get()
        .await?;

    let tasks = Task::query().filter(Task::user_id.eq(user.id)).get().await?;
    let documents = Document::query()
        .filter(Document::user_id.eq(user.id))
        .get()
        .await?;

    let components = components_for(&courses).await?;
    let computations: Vec<CourseComputation> = courses
        .iter()
        .map(|course| {
            let list = components.get(&course.id).cloned().unwrap_or_default();

            CourseComputation::from_components(course, &list)
        })
        .collect();

    let mut semesters: Vec<i32> = courses.iter().map(|course| course.semester).collect();
    semesters.sort_unstable();
    semesters.dedup();

    Ok(inertia::render(
        "courses/Index",
        props! {
            courses => computations.iter().map(|computation| json!({
                "id": computation.id,
                "name": computation.name,
                "code": computation.code,
                "credits": computation.credits,
                "lecturer": computation.lecturer,
                "room": computation.room,
                "semester": computation.semester,
                "score": computation.score,
                "letter": computation.letter,
                "point": computation.point,
                "predicate": computation.predicate,
                "components": computation.components.len(),
                "taskOpen": tasks.iter().filter(|task| task.course_id == Some(computation.id) && task.is_open()).count(),
                "taskDone": tasks.iter().filter(|task| task.course_id == Some(computation.id) && !task.is_open()).count(),
                "documents": documents.iter().filter(|document| document.course_id == Some(computation.id)).count(),
            })).collect::<Vec<_>>(),
            semesters,
            stats => json!({
                "courseCount": courses.len(),
                "credits": courses.iter().map(|course| course.credits).sum::<i32>(),
                "semesterCount": semesters.len(),
            }),
        },
    ))
}

pub async fn create(user: Authenticated<User>) -> Page {
    inertia::render(
        "courses/Form",
        props! {
            course => serde_json::Value::Null,
            defaults => json!({ "semester": user.semester, "credits": 3 }),
        },
    )
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<CourseForm>) -> laravel::Result<Redirect> {
    let course = create!(Course {
        user_id: user.id,
        name: &form.name,
        code: form.code,
        credits: form.credits,
        lecturer: form.lecturer,
        room: form.room,
        semester: form.semester,
        note: form.note,
    })
    .await?;

    Ok(Redirect::to(format!("/mata-kuliah/{}", course.id))
        .with("toast", "Mata kuliah ditambahkan. Lengkapi komponen nilainya."))
}

pub async fn show(user: Authenticated<User>, course: Course) -> laravel::Result<Page> {
    ensure_owner(course.user_id, user.id)?;

    let components = GradeComponent::query()
        .filter(GradeComponent::course_id.eq(course.id))
        .order_by(GradeComponent::id)
        .get()
        .await?;

    let computation = CourseComputation::from_components(&course, &components);

    let tasks = Task::query()
        .filter(Task::user_id.eq(user.id) & Task::course_id.eq(course.id))
        .get()
        .await?;

    let documents = Document::query()
        .filter(Document::user_id.eq(user.id) & Document::course_id.eq(course.id))
        .order_by(Document::created_at.desc())
        .get()
        .await?;

    let quizzes = Quiz::query()
        .filter(Quiz::user_id.eq(user.id) & Quiz::course_id.eq(course.id))
        .order_by(Quiz::created_at.desc())
        .get()
        .await?;

    Ok(inertia::render(
        "courses/Show",
        props! {
            course => json!({
                "id": course.id,
                "name": course.name,
                "code": course.code,
                "credits": course.credits,
                "lecturer": course.lecturer,
                "room": course.room,
                "semester": course.semester,
                "note": course.note,
            }),
            computation,
            tasks => tasks.iter().map(|task| task_payload(task, Some(course.name.as_str()))).collect::<Vec<_>>(),
            documents => documents.iter().map(|document| json!({
                "id": document.id,
                "title": document.title,
                "kind": document.kind(),
                "size": document.human_size(),
                "createdAt": document.created_at.to_string(),
            })).collect::<Vec<_>>(),
            quizzes => quizzes.iter().map(|quiz| json!({
                "id": quiz.id,
                "title": quiz.title,
                "description": quiz.description,
            })).collect::<Vec<_>>(),
        },
    ))
}

pub async fn edit(user: Authenticated<User>, course: Course) -> laravel::Result<Page> {
    ensure_owner(course.user_id, user.id)?;

    Ok(inertia::render(
        "courses/Form",
        props! {
            course => json!({
                "id": course.id,
                "name": course.name,
                "code": course.code,
                "credits": course.credits,
                "lecturer": course.lecturer,
                "room": course.room,
                "semester": course.semester,
                "note": course.note,
            }),
            defaults => json!({ "semester": course.semester, "credits": course.credits }),
        },
    ))
}

pub async fn update(
    user: Authenticated<User>,
    mut course: Course,
    Valid(form): Valid<CourseForm>,
) -> laravel::Result<Redirect> {
    ensure_owner(course.user_id, user.id)?;

    update!(course {
        name: &form.name,
        code: form.code,
        credits: form.credits,
        lecturer: form.lecturer,
        room: form.room,
        semester: form.semester,
        note: form.note,
    })
    .await?;

    Ok(Redirect::to(format!("/mata-kuliah/{}", course.id)).with("toast", "Mata kuliah diperbarui."))
}

pub async fn destroy(user: Authenticated<User>, course: Course) -> laravel::Result<Redirect> {
    ensure_owner(course.user_id, user.id)?;

    course.delete().await?;

    Ok(Redirect::to("/mata-kuliah").with("toast", "Mata kuliah dan komponen nilainya dihapus."))
}

async fn components_for(courses: &[Course]) -> laravel::Result<HashMap<i64, Vec<GradeComponent>>> {
    let ids: Vec<i64> = courses.iter().map(|course| course.id).collect();

    if ids.is_empty() {
        return Ok(HashMap::new());
    }

    let components = GradeComponent::query()
        .filter(GradeComponent::course_id.is_in(ids))
        .order_by(GradeComponent::id)
        .get()
        .await?;

    let mut grouped: HashMap<i64, Vec<GradeComponent>> = HashMap::new();

    for component in components {
        grouped.entry(component.course_id).or_default().push(component);
    }

    Ok(grouped)
}
