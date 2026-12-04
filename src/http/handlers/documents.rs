use laravel::auth::Authenticated;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::storage::{self, FileResponse};
use laravel::validation::Valid;
use serde_json::json;

use crate::models::{Course, Document, User};

use super::{civil_from_timestamp, ensure_owner};

#[laravel::input]
#[validate(authenticated)]
pub struct UploadForm {
    #[validate(required, max_length(140), label = "judul materi")]
    pub title: String,
    #[validate(max_length(1000), label = "deskripsi")]
    pub description: Option<String>,
    pub course_id: Option<i64>,
    #[validate(
        required,
        file,
        max_kilobytes(10240),
        mimes(
            "pdf", "doc", "docx", "ppt", "pptx", "xls", "xlsx", "csv", "txt", "png", "jpg", "jpeg", "webp"
        ),
        label = "berkas"
    )]
    pub file: UploadedFile,
}

#[laravel::query]
pub struct DocumentFilter {
    pub course: Option<i64>,
    pub kind: Option<String>,
    pub q: Option<String>,
}

pub async fn index(user: Authenticated<User>, request: Request) -> laravel::Result<Page> {
    let filters: DocumentFilter = request.query().await?;

    let search = filters
        .q
        .map(|value| value.trim().to_owned())
        .filter(|value| !value.is_empty());

    let mut condition = Document::user_id.eq(user.id);

    if let Some(course_id) = filters.course {
        condition &= Document::course_id.eq(course_id);
    }

    if let Some(term) = &search {
        condition &= Document::title.contains(term) | Document::original_name.contains(term);
    }

    let documents = Document::query()
        .filter(condition)
        .order_by(Document::created_at.desc())
        .get()
        .await?;

    let courses = Course::query()
        .filter(Course::user_id.eq(user.id))
        .order_by(Course::name)
        .get()
        .await?;

    let names: std::collections::HashMap<i64, String> = courses
        .iter()
        .map(|course| (course.id, course.name.clone()))
        .collect();

    let filtered: Vec<&Document> = documents
        .iter()
        .filter(|document| {
            filters
                .kind
                .as_deref()
                .map(|kind| document.kind() == kind)
                .unwrap_or(true)
        })
        .collect();

    let total_size: i64 = documents.iter().map(|document| document.size).sum();

    Ok(inertia::render(
        "documents/Index",
        props! {
            documents => filtered.iter().map(|document| json!({
                "id": document.id,
                "title": document.title,
                "description": document.description,
                "kind": document.kind(),
                "size": document.human_size(),
                "originalName": document.original_name,
                "previewable": document.previewable(),
                "courseId": document.course_id,
                "courseName": document.course_id.and_then(|id| names.get(&id)).cloned(),
                "createdAt": document.created_at.to_string(),
                "createdLabel": civil_from_timestamp(&document.created_at.to_string()).long(),
            })).collect::<Vec<_>>(),
            courses => courses.iter().map(|course| json!({ "id": course.id, "name": course.name })).collect::<Vec<_>>(),
            filters => json!({ "course": filters.course, "kind": filters.kind, "q": search }),
            stats => json!({
                "count": documents.len(),
                "totalSize": human_size(total_size),
                "courseCount": names.len(),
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
        "documents/Create",
        props! {
            courses => courses.iter().map(|course| json!({ "id": course.id, "name": course.name })).collect::<Vec<_>>(),
        },
    ))
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<UploadForm>) -> laravel::Result<Redirect> {
    if let Some(course_id) = form.course_id {
        let course = Course::find_or_fail(course_id).await?;

        ensure_owner(course.user_id, user.id)?;
    }

    let original_name = form.file.client_name().to_owned();
    let mime = form.file.content_type().map(str::to_owned);
    let size = form.file.size() as i64;

    let path = form.file.store(format!("materi/{}", user.id)).await?;

    create!(Document {
        user_id: user.id,
        course_id: form.course_id,
        title: &form.title,
        description: form.description,
        path,
        original_name,
        mime,
        size,
    })
    .await?;

    Ok(Redirect::to("/materi").with("toast", "Materi tersimpan di koleksimu."))
}

pub async fn show(user: Authenticated<User>, document: Document) -> laravel::Result<Page> {
    ensure_owner(document.user_id, user.id)?;

    let course = match document.course_id {
        Some(id) => Course::find(id).await?,
        None => None,
    };

    Ok(inertia::render(
        "documents/Show",
        props! {
            document => json!({
                "id": document.id,
                "title": document.title,
                "description": document.description,
                "kind": document.kind(),
                "size": document.human_size(),
                "originalName": document.original_name,
                "mime": document.mime,
                "previewable": document.previewable(),
                "createdAt": document.created_at.to_string(),
                "createdLabel": civil_from_timestamp(&document.created_at.to_string()).long(),
            }),
            course => course.map(|course| json!({ "id": course.id, "name": course.name, "code": course.code })),
        },
    ))
}

/// Menyajikan berkas secara inline supaya bisa dipratinjau di peramban.
///
/// Respons disusun sendiri karena penyaji bawaan menambahkan CSP `sandbox`
/// yang membuat penampil PDF peramban menolak menggambar halaman.
pub async fn preview(
    user: Authenticated<User>,
    document: Document,
) -> laravel::Result<laravel::axum::response::Response> {
    use laravel::axum::body::Body;
    use laravel::axum::http::{HeaderValue, header};

    ensure_owner(document.user_id, user.id)?;

    let body = storage::get(&document.path).await?;

    let mut response = laravel::axum::response::Response::new(Body::from(body));

    let headers = response.headers_mut();

    if let Ok(value) = HeaderValue::try_from(document.preview_mime()) {
        headers.insert(header::CONTENT_TYPE, value);
    }

    let name = ascii_filename(&document.original_name);

    if let Ok(value) = HeaderValue::try_from(format!("inline; filename=\"{name}\"")) {
        headers.insert(header::CONTENT_DISPOSITION, value);
    }

    headers.insert(
        header::X_CONTENT_TYPE_OPTIONS,
        HeaderValue::from_static("nosniff"),
    );

    Ok(response)
}

/// Nama berkas yang aman dipakai di header (hanya ASCII).
fn ascii_filename(name: &str) -> String {
    name.chars()
        .map(|character| {
            if character.is_ascii_graphic() && character != '"' {
                character
            } else {
                '_'
            }
        })
        .collect()
}

pub async fn download(user: Authenticated<User>, document: Document) -> laravel::Result<FileResponse> {
    ensure_owner(document.user_id, user.id)?;

    Ok(storage::download(&document.path)?.name(&document.original_name))
}

pub async fn destroy(user: Authenticated<User>, document: Document) -> laravel::Result<Redirect> {
    ensure_owner(document.user_id, user.id)?;

    storage::delete(&document.path).await?;

    document.delete().await?;

    Ok(Redirect::to("/materi").with("toast", "Materi dihapus dari koleksi."))
}

fn human_size(bytes: i64) -> String {
    const KB: f64 = 1024.0;

    let size = bytes as f64;

    if size < KB {
        format!("{bytes} B")
    } else if size < KB * KB {
        format!("{:.0} KB", size / KB)
    } else {
        format!("{:.1} MB", size / (KB * KB))
    }
}
