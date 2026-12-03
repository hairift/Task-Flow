use std::collections::HashMap;

use laravel::auth::{Auth, Authenticated};
use laravel::inertia::{self, Page, props};
use serde_json::json;

use crate::http::handlers::grades::computations_for;
use crate::models::{Attempt, Course, Document, Quiz, Task, TaskPriority, User};
use crate::services::grades;

use super::{civil, civil_from_timestamp, due_label, today};

/// Halaman publik. Pengguna yang sudah masuk tetap melihatnya, dengan tautan
/// langsung ke ruang kerja.
pub async fn welcome(auth: Auth<User>) -> laravel::Result<Page> {
    let signed_in = auth.check().await?;

    Ok(inertia::render(
        "Welcome",
        props! {
            signedIn => signed_in,
        },
    ))
}

#[laravel::auth::page(home)]
pub async fn show(user: Authenticated<User>) -> laravel::Result<Page> {
    let today = today();

    let tasks = Task::query().filter(Task::user_id.eq(user.id)).get().await?;
    let courses = Course::query()
        .filter(Course::user_id.eq(user.id))
        .order_by(Course::name)
        .get()
        .await?;

    let names: HashMap<i64, String> = courses
        .iter()
        .map(|course| (course.id, course.name.clone()))
        .collect();

    let open: Vec<&Task> = tasks.iter().filter(|task| task.is_open()).collect();

    let due_today = open
        .iter()
        .filter(|task| task.due_date.map(civil) == Some(today))
        .count();

    let overdue = open
        .iter()
        .filter(|task| {
            task.due_date
                .map(|date| civil(date).epoch_day() < today.epoch_day())
                .unwrap_or(false)
        })
        .count();

    let urgent = open
        .iter()
        .filter(|task| task.priority == TaskPriority::Urgent)
        .count();

    let mut upcoming: Vec<&Task> = open
        .iter()
        .copied()
        .filter(|task| task.due_date.is_some())
        .collect();

    upcoming.sort_by_key(|task| {
        task.due_date
            .map(|date| civil(date).epoch_day())
            .unwrap_or(i64::MAX)
    });
    upcoming.truncate(5);

    let done = tasks.iter().filter(|task| !task.is_open()).count();
    let completion_rate = if tasks.is_empty() {
        0
    } else {
        ((done as f64 / tasks.len() as f64) * 100.0).round() as i64
    };

    let mut activity = Vec::new();
    let mut week_done = 0;

    for offset in -6..=0 {
        let day = today.add_days(offset);

        let count = tasks
            .iter()
            .filter(|task| {
                task.completed_at
                    .map(|at| civil_from_timestamp(&at.to_string()) == day)
                    .unwrap_or(false)
            })
            .count();

        week_done += count;

        activity.push(json!({
            "label": if offset == 0 { "Hari ini".to_owned() } else { day.weekday()[..3].to_owned() },
            "count": count,
            "isToday": offset == 0,
        }));
    }

    let computations = computations_for(user.id).await?;
    let summary = grades::summarise(&computations);

    let documents = Document::query()
        .filter(Document::user_id.eq(user.id))
        .order_by(Document::created_at.desc())
        .limit(4)
        .get()
        .await?;

    let document_count = Document::query()
        .filter(Document::user_id.eq(user.id))
        .count()
        .await?;
    let quiz_count = Quiz::query().filter(Quiz::user_id.eq(user.id)).count().await?;

    let attempts = Attempt::query()
        .filter(Attempt::user_id.eq(user.id))
        .get()
        .await?;

    let quiz_average = if attempts.is_empty() {
        None
    } else {
        Some((attempts.iter().map(|attempt| attempt.score).sum::<f64>() / attempts.len() as f64).round())
    };

    Ok(inertia::render(
        "Dashboard",
        props! {
            today => json!({
                "iso": today.iso(),
                "label": today.full(),
                "short": today.short(),
            }),
            stats => json!({
                "openTasks": open.len(),
                "urgent": urgent,
                "dueToday": due_today,
                "overdue": overdue,
                "doneTasks": done,
                "completionRate": completion_rate,
                "weekDone": week_done,
                "gpa": summary.gpa,
                "gradedCredits": summary.graded_credits,
                "credits": summary.credits,
                "courseCount": summary.course_count,
                "completeCourses": summary.complete_courses,
                "documentCount": document_count,
                "quizCount": quiz_count,
                "quizAverage": quiz_average,
                "attemptCount": attempts.len(),
                "targetGpa": user.target_gpa,
            }),
            upcoming => upcoming.iter().map(|task| json!({
                "id": task.id,
                "title": task.title,
                "courseName": task.course_id.and_then(|id| names.get(&id)).cloned(),
                "dueLabel": task.due_date.map(due_label),
                "daysLeft": task.due_date.map(|date| today.days_until(civil(date))),
                "priority": task.priority,
                "priorityLabel": task.priority.label(),
                "status": task.status,
                "progress": task.progress,
            })).collect::<Vec<_>>(),
            activity,
            documents => documents.iter().map(|document| json!({
                "id": document.id,
                "title": document.title,
                "kind": document.kind(),
                "size": document.human_size(),
                "courseName": document.course_id.and_then(|id| names.get(&id)).cloned(),
                "createdAt": document.created_at.to_string(),
            })).collect::<Vec<_>>(),
        },
    ))
}
