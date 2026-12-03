//! Aritmetika tanggal sipil tanpa bergantung pada zona waktu.
//!
//! Tanggal akademik selalu tanggal kalender, jadi konversi ke "hari sejak epoch"
//! membuat selisih hari, nama pekan, dan rentang tujuh hari menjadi hitungan
//! bilangan bulat yang sederhana dan bisa diuji.

const MONTHS: [&str; 12] = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
];

const MONTHS_SHORT: [&str; 12] = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const WEEKDAYS: [&str; 7] = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

/// Tanggal sipil: tahun, bulan (1–12), hari (1–31).
#[derive(Clone, Copy, Debug, PartialEq, Eq, PartialOrd, Ord)]
pub struct Civil {
    pub year: i32,
    pub month: u32,
    pub day: u32,
}

impl Civil {
    pub fn new(year: i32, month: u32, day: u32) -> Self {
        Self {
            year,
            month: month.clamp(1, 12),
            day: day.clamp(1, 31),
        }
    }

    /// Membaca bentuk ISO `YYYY-MM-DD`.
    pub fn parse(raw: &str) -> Self {
        let mut parts = raw.split('-');

        let year = parts.next().and_then(|part| part.parse().ok()).unwrap_or(1970);
        let month = parts.next().and_then(|part| part.parse().ok()).unwrap_or(1);
        let day = parts.next().and_then(|part| part.parse().ok()).unwrap_or(1);

        Self::new(year, month, day)
    }

    /// Hari sejak 1970-01-01 (algoritma Howard Hinnant).
    pub fn epoch_day(self) -> i64 {
        let year = if self.month <= 2 { self.year - 1 } else { self.year } as i64;
        let era = if year >= 0 { year } else { year - 399 } / 400;
        let year_of_era = year - era * 400;
        let month = self.month as i64;
        let day_of_year = (153 * (month + if month > 2 { -3 } else { 9 }) + 2) / 5 + self.day as i64 - 1;
        let day_of_era = year_of_era * 365 + year_of_era / 4 - year_of_era / 100 + day_of_year;

        era * 146_097 + day_of_era - 719_468
    }

    pub fn from_epoch_day(day: i64) -> Self {
        let day = day + 719_468;
        let era = if day >= 0 { day } else { day - 146_096 } / 146_097;
        let day_of_era = day - era * 146_097;
        let year_of_era = (day_of_era - day_of_era / 1460 + day_of_era / 36_524 - day_of_era / 146_096) / 365;
        let year = year_of_era + era * 400;
        let day_of_year = day_of_era - (365 * year_of_era + year_of_era / 4 - year_of_era / 100);
        let month_pivot = (5 * day_of_year + 2) / 153;
        let day = day_of_year - (153 * month_pivot + 2) / 5 + 1;
        let month = month_pivot + if month_pivot < 10 { 3 } else { -9 };

        Self::new(
            (year + if month <= 2 { 1 } else { 0 }) as i32,
            month as u32,
            day as u32,
        )
    }

    pub fn add_days(self, days: i64) -> Self {
        Self::from_epoch_day(self.epoch_day() + days)
    }

    pub fn days_until(self, other: Self) -> i64 {
        other.epoch_day() - self.epoch_day()
    }

    /// Indeks pekan, 0 = Minggu.
    pub fn weekday_index(self) -> usize {
        ((self.epoch_day() + 4).rem_euclid(7)) as usize
    }

    pub fn weekday(self) -> &'static str {
        WEEKDAYS[self.weekday_index()]
    }

    pub fn month_name(self) -> &'static str {
        MONTHS[(self.month - 1) as usize]
    }

    pub fn month_short(self) -> &'static str {
        MONTHS_SHORT[(self.month - 1) as usize]
    }

    pub fn iso(self) -> String {
        format!("{:04}-{:02}-{:02}", self.year, self.month, self.day)
    }

    /// `3 Desember 2026`
    pub fn long(self) -> String {
        format!("{} {} {}", self.day, self.month_name(), self.year)
    }

    /// `3 Des`
    pub fn short(self) -> String {
        format!("{} {}", self.day, self.month_short())
    }

    /// `Kamis, 3 Desember 2026`
    pub fn full(self) -> String {
        format!("{}, {}", self.weekday(), self.long())
    }

    /// `3/12`
    pub fn numeric(self) -> String {
        format!("{}/{}", self.day, self.month)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_trips_through_epoch_days() {
        let date = Civil::new(2026, 12, 3);

        assert_eq!(Civil::from_epoch_day(date.epoch_day()), date);
    }

    #[test]
    fn knows_the_weekday() {
        // 3 Desember 2026 jatuh pada hari Kamis.
        assert_eq!(Civil::new(2026, 12, 3).weekday(), "Kamis");
    }

    #[test]
    fn counts_days_between_dates() {
        let today = Civil::new(2026, 12, 3);

        assert_eq!(today.days_until(Civil::new(2026, 12, 10)), 7);
        assert_eq!(today.days_until(Civil::new(2026, 12, 1)), -2);
    }

    #[test]
    fn adds_days_across_month_boundaries() {
        let date = Civil::new(2026, 1, 30).add_days(3);

        assert_eq!(date, Civil::new(2026, 2, 2));
    }
}
