fn main() {
    // Migrasi dikompilasi ke dalam biner, jadi Cargo harus tahu saat folder berubah.
    println!("cargo::rerun-if-changed=database/migrations");
}
