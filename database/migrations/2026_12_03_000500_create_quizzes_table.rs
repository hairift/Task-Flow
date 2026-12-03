use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("quizzes", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("course_id").nullable().references("courses").null_on_delete();
            table.foreign_id("document_id").nullable().references("documents").null_on_delete();
            table.string("title");
            table.text("description").nullable();
            table.timestamps();
        })
        .await?;

    tx.schema()
        .create("questions", |table| {
            table.id();
            table.foreign_id("quiz_id").constrained().cascade_on_delete();
            table.text("prompt");
            table.json("options");
            table.integer("correct_index").default(0);
            table.text("explanation").nullable();
            table.integer("position").default(0);
            table.timestamps();

            table.index(["quiz_id", "position"]);
        })
        .await
}
