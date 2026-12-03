use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::Valid;

use crate::http::handlers::dashboard;
use crate::models::User;

#[laravel::input]
#[validate(anyone)]
pub struct LoginForm {
    #[validate(required, email, label = "email")]
    pub email: String,
    #[validate(required, label = "kata sandi")]
    pub password: Password,
    #[serde(default)]
    pub remember: bool,
}

#[laravel::input]
#[validate(anyone)]
pub struct RegisterForm {
    #[validate(required, max_length(80), label = "nama")]
    pub name: String,
    #[validate(required, email, unique(User::email), label = "email")]
    pub email: String,
    #[validate(required, min_length(8), confirmed, label = "kata sandi")]
    pub password: Password,
    #[validate(min_value(1), max_value(14), label = "semester")]
    pub semester: Option<i32>,
}

#[laravel::auth::page(login)]
pub async fn show_login() -> Page {
    inertia::render("auth/Login", props! {})
}

pub async fn login(auth: Auth<User>, Valid(form): Valid<LoginForm>) -> laravel::Result<Redirect> {
    auth.attempt(&form.email, &form.password)
        .remember(form.remember)
        .await?;

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn show_register() -> Page {
    inertia::render("auth/Register", props! {})
}

pub async fn register(auth: Auth<User>, Valid(form): Valid<RegisterForm>) -> laravel::Result<Redirect> {
    let user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
        semester: form.semester.unwrap_or(1),
    })
    .await?;

    auth.login(&user).await?;

    Ok(Redirect::route(dashboard::show, ()).with(
        "toast",
        "Selamat datang di TaskFlow. Mulai dengan menambah mata kuliah.",
    ))
}

pub async fn logout(auth: Auth<User>, inertia: laravel::inertia::Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;

    inertia.clear_history();

    Ok(Redirect::to("/"))
}
