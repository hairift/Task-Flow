use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("grade_components", |table| {
            table.id();
            table.foreign_id("course_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("kind").default("assignment");
            table.integer("weight").default(0);
            table.float("score").nullable();
            table.timestamps();

            table.index(["course_id"]);
        })
        .await
}
