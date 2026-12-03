use laravel::auth::Authenticated;
use laravel::db::Condition;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::validation::Valid;
use serde_json::json;

use crate::models::{Course, Task, TaskPriority, TaskStatus, User};

use super::{civil, days_from_today, due_label, ensure_owner, today};

#[laravel::input]
#[validate(authenticated)]
pub struct TaskForm {
    #[validate(required, max_length(160), label = "judul")]
    pub title: String,
    #[validate(max_length(4000), label = "catatan")]
    pub notes: Option<String>,
    #[validate(date, label = "tenggat")]
    pub due_date: Option<Date>,
    #[validate(required, one_of("low", "normal", "high", "urgent"), label = "prioritas")]
    pub priority: String,
    #[validate(one_of("todo", "doing", "done"), label = "status")]
    pub status: Option<String>,
    #[validate(min_value(0), max_value(100), label = "progres")]
    pub progress: Option<i32>,
    pub course_id: Option<i64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StatusForm {
    #[validate(required, one_of("todo", "doing", "done"), label = "status")]
    pub status: String,
}

#[laravel::query]
pub struct TaskFilter {
    pub filter: Option<String>,
    pub course: Option<i64>,
    pub priority: Option<String>,
    pub q: Option<String>,
}

/// Bentuk data tugas yang dikirim ke halaman.
pub fn payload(task: &Task, course_name: Option<&str>) -> serde_json::Value {
    let days = task.due_date.map(days_from_today);

    json!({
        "id": task.id,
        "title": task.title,
        "notes": task.notes,
        "courseId": task.course_id,
        "courseName": course_name,
        "dueDate": task.due_date.map(|date| civil(date).iso()),
        "dueLabel": task.due_date.map(due_label),
        "daysLeft": days,
        "priority": task.priority,
        "priorityLabel": task.priority.label(),
        "status": task.status,
        "statusLabel": task.status.label(),
        "progress": task.progress,
        "completedAt": task.completed_at.map(|at| at.to_string()),
        "createdAt": task.created_at.to_string(),
    })
}

fn priority_from(slug: &str) -> TaskPriority {
    match slug {
        "low" => TaskPriority::Low,
        "high" => TaskPriority::High,
        "urgent" => TaskPriority::Urgent,
        _ => TaskPriority::Normal,
    }
}

fn status_from(slug: &str) -> TaskStatus {
    match slug {
        "doing" => TaskStatus::Doing,
        "done" => TaskStatus::Done,
        _ => TaskStatus::Todo,
    }
}

fn rank(priority: TaskPriority) -> u8 {
    match priority {
        TaskPriority::Urgent => 0,
        TaskPriority::High => 1,
        TaskPriority::Normal => 2,
        TaskPriority::Low => 3,
    }
}

fn sort_tasks(tasks: &mut [Task]) {
    tasks.sort_by(|a, b| {
        let a_done = a.status == TaskStatus::Done;
        let b_done = b.status == TaskStatus::Done;

        a_done
            .cmp(&b_done)
            .then_with(|| {
                let a_due = a.due_date.map(|date| civil(date).epoch_day()).unwrap_or(i64::MAX);
                let b_due = b.due_date.map(|date| civil(date).epoch_day()).unwrap_or(i64::MAX);

                a_due.cmp(&b_due)
            })
            .then_with(|| rank(a.priority).cmp(&rank(b.priority)))
            .then_with(|| b.id.cmp(&a.id))
    });
}

pub async fn index(user: Authenticated<User>, request: Request) -> laravel::Result<Page> {
    let filters: TaskFilter = request.query().await?;

    let filter = filters.filter.unwrap_or_else(|| "open".to_owned());
    let search = filters
        .q
        .map(|value| value.trim().to_owned())
        .filter(|value| !value.is_empty());

    let today = today();
    let mut condition: Condition = Task::user_id.eq(user.id);

    match filter.as_str() {
        "done" => condition &= Task::status.eq(TaskStatus::Done),
        "all" => {}
        "today" => condition &= Task::due_date.eq(laravel::time::today()) & Task::status.ne(TaskStatus::Done),
        "overdue" => {
            condition &= Task::due_date.lt(laravel::time::today()) & Task::status.ne(TaskStatus::Done);
        }
        _ => condition &= Task::status.ne(TaskStatus::Done),
    }

    if let Some(course_id) = filters.course {
        condition &= Task::course_id.eq(course_id);
    }

    if let Some(priority) = filters.priority.as_deref().and_then(|value| match value {
        "low" => Some(TaskPriority::Low),
        "normal" => Some(TaskPriority::Normal),
        "high" => Some(TaskPriority::High),
        "urgent" => Some(TaskPriority::Urgent),
        _ => None,
    }) {
        condition &= Task::priority.eq(priority);
    }

    if let Some(term) = &search {
        condition &= Task::title.contains(term) | Task::notes.contains(term);
    }

    let mut tasks = Task::query().filter(condition).get().await?;

    sort_tasks(&mut tasks);

    let courses = Course::query()
        .filter(Course::user_id.eq(user.id))
        .order_by(Course::name)
        .get()
        .await?;

    let names: std::collections::HashMap<i64, String> = courses
        .iter()
        .map(|course| (course.id, course.name.clone()))
        .collect();

    let all = Task::query().filter(Task::user_id.eq(user.id)).get().await?;

    let counts = json!({
        "open": all.iter().filter(|task| task.is_open()).count(),
        "done": all.iter().filter(|task| !task.is_open()).count(),
        "today": all.iter().filter(|task| task.is_open() && task.due_date.map(civil) == Some(today)).count(),
        "overdue": all.iter().filter(|task| task.is_open() && task.due_date.map(|date| civil(date).epoch_day() < today.epoch_day()).unwrap_or(false)).count(),
    });

    Ok(inertia::render(
        "tasks/Index",
        props! {
            tasks => tasks.iter().map(|task| payload(task, task.course_id.and_then(|id| names.get(&id)).map(String::as_str))).collect::<Vec<_>>(),
            courses => courses.iter().map(|course| json!({ "id": course.id, "name": course.name })).collect::<Vec<_>>(),
            counts,
            filters => json!({
                "filter": filter,
                "course": filters.course,
                "priority": filters.priority,
                "q": search,
            }),
        },
    ))
}

pub async fn create(user: Authenticated<User>) -> laravel::Result<Page> {
    let courses = Course::query()
        .filter(Course::user_id.eq(user.id))
        .order_by(Course::name)
        .get()
        .await?;

    Ok(inertia::render(
        "tasks/Form",
        props! {
            task => serde_json::Value::Null,
            courses => courses.iter().map(|course| json!({ "id": course.id, "name": course.name, "code": course.code })).collect::<Vec<_>>(),
            defaults => json!({ "courseId": courses.first().map(|course| course.id) }),
        },
    ))
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<TaskForm>) -> laravel::Result<Redirect> {
    let status = status_from(form.status.as_deref().unwrap_or("todo"));

    if let Some(course_id) = form.course_id {
        let course = Course::find_or_fail(course_id).await?;

        ensure_owner(course.user_id, user.id)?;
    }

    create!(Task {
        user_id: user.id,
        course_id: form.course_id,
        title: &form.title,
        notes: form.notes,
        due_date: form.due_date,
        priority: priority_from(&form.priority),
        status,
        progress: if status == TaskStatus::Done {
            100
        } else {
            form.progress.unwrap_or(0)
        },
        completed_at: if status == TaskStatus::Done {
            Some(laravel::now())
        } else {
            None
        },
    })
    .await?;

    Ok(Redirect::to("/tugas").with("toast", "Tugas baru tersimpan."))
}

pub async fn show(user: Authenticated<User>, task: Task) -> laravel::Result<Page> {
    ensure_owner(task.user_id, user.id)?;

    let course = match task.course_id {
        Some(id) => Course::find(id).await?,
        None => None,
    };

    Ok(inertia::render(
        "tasks/Show",
        props! {
            task => payload(&task, course.as_ref().map(|course| course.name.as_str())),
            course => course.map(|course| json!({
                "id": course.id,
                "name": course.name,
                "code": course.code,
                "credits": course.credits,
            })),
        },
    ))
}

pub async fn edit(user: Authenticated<User>, task: Task) -> laravel::Result<Page> {
    ensure_owner(task.user_id, user.id)?;

    let courses = Course::query()
        .filter(Course::user_id.eq(user.id))
        .order_by(Course::name)
        .get()
        .await?;

    let course = match task.course_id {
        Some(id) => Course::find(id).await?,
        None => None,
    };

    Ok(inertia::render(
        "tasks/Form",
        props! {
            task => payload(&task, course.as_ref().map(|course| course.name.as_str())),
            courses => courses.iter().map(|course| json!({ "id": course.id, "name": course.name, "code": course.code })).collect::<Vec<_>>(),
            defaults => json!({ "courseId": task.course_id }),
        },
    ))
}

pub async fn update(
    user: Authenticated<User>,
    mut task: Task,
    Valid(form): Valid<TaskForm>,
) -> laravel::Result<Redirect> {
    ensure_owner(task.user_id, user.id)?;

    if let Some(course_id) = form.course_id {
        let course = Course::find_or_fail(course_id).await?;

        ensure_owner(course.user_id, user.id)?;
    }

    let status = status_from(form.status.as_deref().unwrap_or("todo"));

    let completed_at = if status == TaskStatus::Done {
        task.completed_at.or_else(|| Some(laravel::now().timestamp()))
    } else {
        None
    };

    let progress = if status == TaskStatus::Done {
        100
    } else {
        form.progress.unwrap_or(task.progress)
    };

    update!(task {
        title: &form.title,
        notes: form.notes,
        due_date: form.due_date,
        priority: priority_from(&form.priority),
        status,
        progress,
        completed_at,
        course_id: form.course_id,
    })
    .await?;

    Ok(Redirect::to("/tugas").with("toast", "Perubahan tugas disimpan."))
}

pub async fn set_status(
    user: Authenticated<User>,
    mut task: Task,
    Valid(form): Valid<StatusForm>,
) -> laravel::Result<Redirect> {
    ensure_owner(task.user_id, user.id)?;

    let status = status_from(&form.status);

    let completed_at = if status == TaskStatus::Done {
        task.completed_at.or_else(|| Some(laravel::now().timestamp()))
    } else {
        None
    };

    let progress = if status == TaskStatus::Done {
        100
    } else {
        task.progress
    };

    update!(task {
        status,
        progress,
        completed_at,
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn destroy(user: Authenticated<User>, task: Task) -> laravel::Result<Redirect> {
    ensure_owner(task.user_id, user.id)?;

    task.delete().await?;

    Ok(Redirect::to("/tugas").with("toast", "Tugas dihapus."))
}
