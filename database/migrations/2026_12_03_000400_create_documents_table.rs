use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("documents", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("course_id").nullable().references("courses").null_on_delete();
            table.string("title");
            table.text("description").nullable();
            table.string("path");
            table.string("original_name");
            table.string("mime").nullable();
            table.big_integer("size").default(0);
            table.timestamps();

            table.index(["user_id", "created_at"]);
        })
        .await
}
