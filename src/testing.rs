use laravel::Application;
use laravel::foundation::ApplicationBuilder;

/// Aplikasi untuk test: konfigurasi terisolasi dan database yang di-refresh tiap test.
pub fn create() -> Application {
    configure().create()
}

pub fn configure() -> ApplicationBuilder {
    crate::configure()
        .for_testing(env!("CARGO_MANIFEST_DIR"))
        .refresh_database()
}
