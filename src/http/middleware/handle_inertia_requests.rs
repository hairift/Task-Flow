use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Task, TaskStatus, User};

/// Data yang selalu tersedia di setiap halaman: pengguna aktif, jumlah tugas
/// terbuka untuk lencana navigasi, dan identitas aplikasi.
pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;

        let (user_payload, open_tasks) = match &user {
            Some(user) => {
                let open = Task::query()
                    .filter(Task::user_id.eq(user.id) & Task::status.ne(TaskStatus::Done))
                    .count()
                    .await?;

                (
                    json!({
                        "id": user.id,
                        "name": user.name,
                        "email": user.email,
                        "semester": user.semester,
                        "studyProgram": user.study_program,
                        "targetGpa": user.target_gpa,
                        "initials": user.initials(),
                        "firstName": user.first_name(),
                    }),
                    open,
                )
            }
            None => (serde_json::Value::Null, 0),
        };

        Ok(props! {
            appName => laravel::config().app.name.clone(),
            auth => json!({ "user": user_payload }),
            nav => json!({ "openTasks": open_tasks }),
            toast => request.session()?.get::<String>("toast"),
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }

    fn configure(&self, config: inertia::Config) -> inertia::Config {
        // Halaman privat tidak boleh muncul lagi lewat tombol kembali setelah keluar.
        config.encrypt_history(true)
    }
}
