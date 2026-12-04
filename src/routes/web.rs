use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{auth, courses, dashboard, documents, grades, profile, quizzes, tasks};

pub fn routes(route: &mut Router) {
    route.get("/", dashboard::welcome);

    // Halaman tamu: pengguna yang sudah masuk langsung diarahkan ke dasbor.
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/masuk", auth::show_login);
        route.post("/masuk", auth::login);
        route.get("/daftar", auth::show_register);
        route.post("/daftar", auth::register);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/keluar", auth::logout);

        route.get("/dasbor", dashboard::show);

        route.get("/tugas", tasks::index);
        route.get("/tugas/baru", tasks::create);
        route.post("/tugas", tasks::store);
        route.get("/tugas/{task}", tasks::show);
        route.get("/tugas/{task}/ubah", tasks::edit);
        route.put("/tugas/{task}", tasks::update);
        route.patch("/tugas/{task}/status", tasks::set_status);
        route.delete("/tugas/{task}", tasks::destroy);

        route.get("/mata-kuliah", courses::index);
        route.get("/mata-kuliah/baru", courses::create);
        route.post("/mata-kuliah", courses::store);
        route.get("/mata-kuliah/{course}", courses::show);
        route.get("/mata-kuliah/{course}/ubah", courses::edit);
        route.put("/mata-kuliah/{course}", courses::update);
        route.delete("/mata-kuliah/{course}", courses::destroy);

        route.get("/nilai", grades::index);
        route.post("/mata-kuliah/{course}/komponen", grades::store_component);
        route.put("/komponen/{grade_component}", grades::update_component);
        route.delete("/komponen/{grade_component}", grades::destroy_component);

        route.get("/materi", documents::index);
        route.get("/materi/unggah", documents::create);
        route.post("/materi", documents::store);
        route.get("/materi/{document}", documents::show);
        route.get("/materi/{document}/unduh", documents::download);
        route.get("/materi/{document}/lihat", documents::preview);
        route.delete("/materi/{document}", documents::destroy);

        route.get("/kuis", quizzes::index);
        route.get("/kuis/baru", quizzes::create);
        route.post("/kuis", quizzes::store);
        route.get("/kuis/hasil/{attempt}", quizzes::result);
        route.get("/kuis/{quiz}", quizzes::show);
        route.post("/kuis/{quiz}/soal", quizzes::store_question);
        route.delete("/kuis/{quiz}", quizzes::destroy);
        route.get("/kuis/{quiz}/kerjakan", quizzes::take);
        route.post("/kuis/{quiz}/kerjakan", quizzes::submit);
        route.delete("/soal/{question}", quizzes::destroy_question);

        route.get("/profil", profile::edit);
        route.put("/profil", profile::update);
        route.put("/profil/sandi", profile::update_password);
    });

    route.fallback(async || laravel::abort(404));
}
