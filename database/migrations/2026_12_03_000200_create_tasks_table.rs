use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("tasks", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("course_id").nullable().references("courses").null_on_delete();
            table.string("title");
            table.text("notes").nullable();
            table.date("due_date").nullable();
            table.string("priority").default("normal");
            table.string("status").default("todo");
            table.integer("progress").default(0);
            table.timestamp("completed_at").nullable();
            table.timestamps();

            table.index(["user_id", "status"]);
            table.index(["user_id", "due_date"]);
        })
        .await
}
