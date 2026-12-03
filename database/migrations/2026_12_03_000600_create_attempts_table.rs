use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("attempts", |table| {
            table.id();
            table.foreign_id("quiz_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.integer("correct_count").default(0);
            table.integer("total_count").default(0);
            table.float("score").default(0);
            table.timestamp("completed_at");
            table.timestamps();

            table.index(["user_id", "quiz_id"]);
        })
        .await?;

    tx.schema()
        .create("attempt_answers", |table| {
            table.id();
            table.foreign_id("attempt_id").constrained().cascade_on_delete();
            table.foreign_id("question_id").constrained().cascade_on_delete();
            table.integer("selected_index").nullable();
            table.boolean("is_correct").default(false);
            table.timestamps();

            table.index(["attempt_id"]);
        })
        .await
}
