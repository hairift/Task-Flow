use std::collections::HashMap;

use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::{Valid, invalid};

use crate::models::{Course, GradeComponent, GradeKind, User};
use crate::services::grades::{self, CourseComputation};

use super::ensure_owner;

/// Memuat semua mata kuliah pengguna beserta komponen nilainya, lalu menghitung
/// skor akhir tiap mata kuliah.
pub async fn computations_for(user_id: i64) -> laravel::Result<Vec<CourseComputation>> {
    let courses = Course::query()
        .filter(Course::user_id.eq(user_id))
        .order_by(Course::semester)
        .order_by(Course::name)
        .get()
        .await?;

    let ids: Vec<i64> = courses.iter().map(|course| course.id).collect();

    let components = if ids.is_empty() {
        Vec::new()
    } else {
        GradeComponent::query()
            .filter(GradeComponent::course_id.is_in(ids))
            .order_by(GradeComponent::id)
            .get()
            .await?
    };

    let mut grouped: HashMap<i64, Vec<GradeComponent>> = HashMap::new();

    for component in components {
        grouped.entry(component.course_id).or_default().push(component);
    }

    Ok(courses
        .iter()
        .map(|course| {
            let list = grouped.remove(&course.id).unwrap_or_default();

            CourseComputation::from_components(course, &list)
        })
        .collect())
}

#[laravel::input]
#[validate(authenticated)]
pub struct ComponentForm {
    #[validate(required, max_length(80), label = "nama komponen")]
    pub name: String,
    #[validate(
        required,
        one_of("assignment", "quiz", "midterm", "final", "practicum", "other"),
        label = "jenis"
    )]
    pub kind: String,
    #[validate(required, min_value(1), max_value(100), label = "bobot")]
    pub weight: i32,
    #[validate(min_value(0), max_value(100), label = "nilai")]
    pub score: Option<f64>,
}

#[laravel::query]
pub struct GradeFilter {
    pub semester: Option<i32>,
}

pub async fn index(user: Authenticated<User>, request: Request) -> laravel::Result<Page> {
    let filter: GradeFilter = request.query().await?;

    let all = computations_for(user.id).await?;

    let mut semesters: Vec<i32> = all.iter().map(|course| course.semester).collect();
    semesters.sort_unstable();
    semesters.dedup();
    semesters.reverse();

    let selected = filter
        .semester
        .filter(|semester| semesters.contains(semester))
        .unwrap_or(user.semester);

    let current: Vec<CourseComputation> = all
        .iter()
        .filter(|course| course.semester == selected)
        .cloned()
        .collect();

    let summary = grades::summarise(&current);
    let cumulative = grades::summarise(&all);
    let plan = grades::plan_target(&current, user.target_gpa);

    Ok(inertia::render(
        "grades/Index",
        props! {
            courses => current,
            summary,
            cumulative,
            plan,
            semesters,
            selectedSemester => selected,
            allCourses => all,
        },
    ))
}

pub async fn store_component(
    user: Authenticated<User>,
    course: Course,
    Valid(form): Valid<ComponentForm>,
) -> laravel::Result<Redirect> {
    ensure_owner(course.user_id, user.id)?;

    let existing = GradeComponent::query()
        .filter(GradeComponent::course_id.eq(course.id))
        .get()
        .await?;

    let used: i32 = existing.iter().map(|component| component.weight).sum();

    if used + form.weight > 100 {
        invalid!(weight => "Total bobot komponen tidak boleh melebihi 100%.");
    }

    let kind = GradeKind::from_slug(&form.kind).unwrap_or(GradeKind::Other);

    create!(GradeComponent {
        course_id: course.id,
        name: &form.name,
        kind,
        weight: form.weight,
        score: form.score,
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn update_component(
    user: Authenticated<User>,
    grade_component: GradeComponent,
    Valid(form): Valid<ComponentForm>,
) -> laravel::Result<Redirect> {
    let course = Course::find_or_fail(grade_component.course_id).await?;

    ensure_owner(course.user_id, user.id)?;

    let others = GradeComponent::query()
        .filter(GradeComponent::course_id.eq(course.id) & GradeComponent::id.ne(grade_component.id))
        .get()
        .await?;

    let used: i32 = others.iter().map(|component| component.weight).sum();

    if used + form.weight > 100 {
        invalid!(weight => "Total bobot komponen tidak boleh melebihi 100%.");
    }

    let kind = GradeKind::from_slug(&form.kind).unwrap_or(GradeKind::Other);

    let mut component = grade_component;

    update!(component {
        name: &form.name,
        kind,
        weight: form.weight,
        score: form.score,
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn destroy_component(
    user: Authenticated<User>,
    grade_component: GradeComponent,
) -> laravel::Result<Redirect> {
    let course = Course::find_or_fail(grade_component.course_id).await?;

    ensure_owner(course.user_id, user.id)?;

    grade_component.delete().await?;

    Ok(Redirect::back())
}
