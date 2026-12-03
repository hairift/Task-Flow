use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("courses", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.string("name");
            table.string("code").nullable();
            table.integer("credits").default(3);
            table.string("lecturer").nullable();
            table.string("room").nullable();
            table.integer("semester").default(1);
            table.text("note").nullable();
            table.timestamps();

            table.index(["user_id", "semester"]);
        })
        .await
}
