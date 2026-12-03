use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::Valid;
use serde_json::json;

use crate::models::{Attempt, AttemptAnswer, Course, Document, Question, Quiz, User};

use super::{civil_from_timestamp, ensure_owner};

#[laravel::input]
#[validate(authenticated)]
pub struct QuizForm {
    #[validate(required, max_length(140), label = "judul kuis")]
    pub title: String,
    #[validate(max_length(1000), label = "deskripsi")]
    pub description: Option<String>,
    pub course_id: Option<i64>,
    pub document_id: Option<i64>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct QuestionForm {
    #[validate(required, max_length(600), label = "pertanyaan")]
    pub prompt: String,
    #[validate(required, max_length(240), label = "pilihan A")]
    pub option_a: String,
    #[validate(required, max_length(240), label = "pilihan B")]
    pub option_b: String,
    #[validate(required, max_length(240), label = "pilihan C")]
    pub option_c: String,
    #[validate(required, max_length(240), label = "pilihan D")]
    pub option_d: String,
    #[validate(required, min_value(0), max_value(3), label = "jawaban benar")]
    pub correct_index: i32,
    #[validate(max_length(800), label = "pembahasan")]
    pub explanation: Option<String>,
}

/// Jawaban yang dikirim saat mengerjakan kuis: id soal menjadi indeks pilihan.
#[laravel::input]
#[validate(authenticated)]
pub struct AnswerForm {
    #[serde(default)]
    pub answer: HashMap<String, i32>,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    let quizzes = Quiz::query()
        .filter(Quiz::user_id.eq(user.id))
        .order_by(Quiz::created_at.desc())
        .get()
        .await?;

    let courses = Course::query()
        .filter(Course::user_id.eq(user.id))
        .order_by(Course::name)
        .get()
        .await?;

    let names: HashMap<i64, String> = courses
        .iter()
        .map(|course| (course.id, course.name.clone()))
        .collect();

    let questions = Question::query()
        .filter(Question::quiz_id.is_in(quizzes.iter().map(|quiz| quiz.id).collect::<Vec<_>>()))
        .get()
        .await?;

    let attempts = Attempt::query()
        .filter(Attempt::user_id.eq(user.id))
        .order_by(Attempt::completed_at.desc())
        .get()
        .await?;

    let mut question_counts: HashMap<i64, usize> = HashMap::new();

    for question in &questions {
        *question_counts.entry(question.quiz_id).or_default() += 1;
    }

    let average = if attempts.is_empty() {
        None
    } else {
        Some((attempts.iter().map(|attempt| attempt.score).sum::<f64>() / attempts.len() as f64).round())
    };

    Ok(inertia::render(
        "quizzes/Index",
        props! {
            quizzes => quizzes.iter().map(|quiz| {
                let own: Vec<&Attempt> = attempts.iter().filter(|attempt| attempt.quiz_id == quiz.id).collect();
                let best = own.iter().map(|attempt| attempt.score).fold(None, |acc: Option<f64>, score| {
                    Some(acc.map(|value| value.max(score)).unwrap_or(score))
                });

                json!({
                    "id": quiz.id,
                    "title": quiz.title,
                    "description": quiz.description,
                    "courseName": quiz.course_id.and_then(|id| names.get(&id)).cloned(),
                    "questions": question_counts.get(&quiz.id).copied().unwrap_or(0),
                    "attempts": own.len(),
                    "best": best,
                    "lastAttempt": own.first().map(|attempt| attempt.score),
                })
            }).collect::<Vec<_>>(),
            stats => json!({
                "count": quizzes.len(),
                "attempts": attempts.len(),
                "average": average,
                "questions": questions.len(),
            }),
            courses => courses.iter().map(|course| json!({ "id": course.id, "name": course.name })).collect::<Vec<_>>(),
        },
    ))
}

pub async fn create(user: Authenticated<User>) -> laravel::Result<Page> {
    let courses = Course::query()
        .filter(Course::user_id.eq(user.id))
        .order_by(Course::name)
        .get()
        .await?;

    let documents = Document::query()
        .filter(Document::user_id.eq(user.id))
        .order_by(Document::title)
        .get()
        .await?;

    Ok(inertia::render(
        "quizzes/Form",
        props! {
            courses => courses.iter().map(|course| json!({ "id": course.id, "name": course.name })).collect::<Vec<_>>(),
            documents => documents.iter().map(|document| json!({ "id": document.id, "title": document.title })).collect::<Vec<_>>(),
        },
    ))
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<QuizForm>) -> laravel::Result<Redirect> {
    if let Some(course_id) = form.course_id {
        let course = Course::find_or_fail(course_id).await?;

        ensure_owner(course.user_id, user.id)?;
    }

    let quiz = create!(Quiz {
        user_id: user.id,
        course_id: form.course_id,
        document_id: form.document_id,
        title: &form.title,
        description: form.description,
    })
    .await?;

    Ok(Redirect::to(format!("/kuis/{}", quiz.id)).with("toast", "Kuis dibuat. Tambahkan soal latihannya."))
}

pub async fn show(user: Authenticated<User>, quiz: Quiz) -> laravel::Result<Page> {
    ensure_owner(quiz.user_id, user.id)?;

    let questions = Question::query()
        .filter(Question::quiz_id.eq(quiz.id))
        .order_by(Question::position)
        .order_by(Question::id)
        .get()
        .await?;

    let course = match quiz.course_id {
        Some(id) => Course::find(id).await?,
        None => None,
    };

    let attempts = Attempt::query()
        .filter(Attempt::quiz_id.eq(quiz.id) & Attempt::user_id.eq(user.id))
        .order_by(Attempt::completed_at.desc())
        .get()
        .await?;

    Ok(inertia::render(
        "quizzes/Show",
        props! {
            quiz => json!({
                "id": quiz.id,
                "title": quiz.title,
                "description": quiz.description,
                "courseName": course.as_ref().map(|course| course.name.clone()),
            }),
            questions => questions.iter().map(|question| json!({
                "id": question.id,
                "prompt": question.prompt,
                "choices": question.choices(),
                "correctIndex": question.correct_index,
                "explanation": question.explanation,
            })).collect::<Vec<_>>(),
            attempts => attempts.iter().map(|attempt| json!({
                "id": attempt.id,
                "score": attempt.score,
                "correctCount": attempt.correct_count,
                "totalCount": attempt.total_count,
                "completedLabel": civil_from_timestamp(&attempt.completed_at.to_string()).long(),
            })).collect::<Vec<_>>(),
        },
    ))
}

pub async fn store_question(
    user: Authenticated<User>,
    quiz: Quiz,
    Valid(form): Valid<QuestionForm>,
) -> laravel::Result<Redirect> {
    ensure_owner(quiz.user_id, user.id)?;

    let position = Question::query()
        .filter(Question::quiz_id.eq(quiz.id))
        .count()
        .await?;

    create!(Question {
        quiz_id: quiz.id,
        prompt: &form.prompt,
        options: json!([form.option_a, form.option_b, form.option_c, form.option_d]),
        correct_index: form.correct_index,
        explanation: form.explanation,
        position: position as i32,
    })
    .await?;

    Ok(Redirect::to(format!("/kuis/{}", quiz.id)).with("toast", "Soal ditambahkan ke kuis."))
}

pub async fn destroy_question(user: Authenticated<User>, question: Question) -> laravel::Result<Redirect> {
    let quiz = Quiz::find_or_fail(question.quiz_id).await?;

    ensure_owner(quiz.user_id, user.id)?;

    let quiz_id = quiz.id;

    question.delete().await?;

    Ok(Redirect::to(format!("/kuis/{quiz_id}")))
}

pub async fn destroy(user: Authenticated<User>, quiz: Quiz) -> laravel::Result<Redirect> {
    ensure_owner(quiz.user_id, user.id)?;

    quiz.delete().await?;

    Ok(Redirect::to("/kuis").with("toast", "Kuis dihapus."))
}

pub async fn take(user: Authenticated<User>, quiz: Quiz) -> laravel::Result<Page> {
    ensure_owner(quiz.user_id, user.id)?;

    let questions = Question::query()
        .filter(Question::quiz_id.eq(quiz.id))
        .order_by(Question::position)
        .order_by(Question::id)
        .get()
        .await?;

    Ok(inertia::render(
        "quizzes/Take",
        props! {
            quiz => json!({
                "id": quiz.id,
                "title": quiz.title,
                "description": quiz.description,
            }),
            questions => questions.iter().map(|question| json!({
                "id": question.id,
                "prompt": question.prompt,
                "choices": question.choices(),
            })).collect::<Vec<_>>(),
        },
    ))
}

pub async fn submit(
    user: Authenticated<User>,
    quiz: Quiz,
    Valid(form): Valid<AnswerForm>,
) -> laravel::Result<Redirect> {
    ensure_owner(quiz.user_id, user.id)?;

    let questions = Question::query()
        .filter(Question::quiz_id.eq(quiz.id))
        .order_by(Question::position)
        .order_by(Question::id)
        .get()
        .await?;

    if questions.is_empty() {
        return Ok(Redirect::to(format!("/kuis/{}", quiz.id)));
    }

    let mut correct_count = 0;
    let mut rows = Vec::new();

    for question in &questions {
        let selected = form.answer.get(&question.id.to_string()).copied();

        let is_correct = selected == Some(question.correct_index);

        if is_correct {
            correct_count += 1;
        }

        rows.push((question.id, selected, is_correct));
    }

    let total = questions.len() as i32;
    let score = ((correct_count as f64 / total as f64) * 100.0 * 100.0).round() / 100.0;

    let attempt = create!(Attempt {
        quiz_id: quiz.id,
        user_id: user.id,
        correct_count,
        total_count: total,
        score,
        completed_at: laravel::now(),
    })
    .await?;

    for (question_id, selected, is_correct) in rows {
        create!(AttemptAnswer {
            attempt_id: attempt.id,
            question_id,
            selected_index: selected,
            is_correct,
        })
        .await?;
    }

    Ok(Redirect::to(format!("/kuis/hasil/{}", attempt.id)))
}

pub async fn result(user: Authenticated<User>, attempt: Attempt) -> laravel::Result<Page> {
    ensure_owner(attempt.user_id, user.id)?;

    let quiz = Quiz::find_or_fail(attempt.quiz_id).await?;

    let answers = AttemptAnswer::query()
        .filter(AttemptAnswer::attempt_id.eq(attempt.id))
        .get()
        .await?;

    let questions = Question::query()
        .filter(Question::quiz_id.eq(quiz.id))
        .order_by(Question::position)
        .order_by(Question::id)
        .get()
        .await?;

    let by_question: HashMap<i64, &AttemptAnswer> = answers
        .iter()
        .map(|answer| (answer.question_id, answer))
        .collect();

    let items: Vec<serde_json::Value> = questions
        .iter()
        .map(|question| {
            let answer = by_question.get(&question.id);

            json!({
                "id": question.id,
                "prompt": question.prompt,
                "choices": question.choices(),
                "correctIndex": question.correct_index,
                "selectedIndex": answer.and_then(|answer| answer.selected_index),
                "isCorrect": answer.map(|answer| answer.is_correct).unwrap_or(false),
                "explanation": question.explanation,
            })
        })
        .collect();

    Ok(inertia::render(
        "quizzes/Result",
        props! {
            quiz => json!({ "id": quiz.id, "title": quiz.title }),
            attempt => json!({
                "id": attempt.id,
                "score": attempt.score,
                "correctCount": attempt.correct_count,
                "totalCount": attempt.total_count,
                "completedLabel": civil_from_timestamp(&attempt.completed_at.to_string()).full(),
            }),
            items,
        },
    ))
}
