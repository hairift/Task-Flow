//! Mesin perhitungan nilai: skor akhir mata kuliah, huruf mutu, IP semester,
//! dan rencana target IP. Semua fungsi di sini murni (tanpa database) supaya
//! mudah diuji dan dipakai ulang oleh dasbor maupun halaman nilai.

use serde::Serialize;

use crate::models::{Course, GradeComponent, GradeKind};

/// Ambang huruf mutu pada skala 0–100, dari tertinggi ke terendah.
const SCALE: [(f64, &str, f64); 9] = [
    (85.0, "A", 4.0),
    (80.0, "A-", 3.7),
    (75.0, "B+", 3.3),
    (70.0, "B", 3.0),
    (65.0, "B-", 2.7),
    (60.0, "C+", 2.3),
    (55.0, "C", 2.0),
    (40.0, "D", 1.0),
    (0.0, "E", 0.0),
];

/// Huruf mutu untuk sebuah skor akhir.
pub fn letter_for(score: f64) -> &'static str {
    SCALE
        .iter()
        .find(|(minimum, _, _)| score >= *minimum)
        .map(|(_, letter, _)| *letter)
        .unwrap_or("E")
}

/// Bobot mutu (0–4) untuk sebuah huruf mutu.
pub fn point_for(letter: &str) -> f64 {
    SCALE
        .iter()
        .find(|(_, name, _)| *name == letter)
        .map(|(_, _, point)| *point)
        .unwrap_or(0.0)
}

/// Sebutan singkat untuk huruf mutu, dipakai sebagai keterangan di antarmuka.
pub fn predicate_for(letter: &str) -> &'static str {
    match letter {
        "A" => "Istimewa",
        "A-" => "Sangat baik",
        "B+" | "B" => "Baik",
        "B-" | "C+" => "Cukup baik",
        "C" => "Cukup",
        "D" => "Kurang",
        _ => "Perlu perbaikan",
    }
}

/// Satu komponen nilai seperti yang dikirim ke halaman.
#[derive(Serialize, Clone)]
pub struct ComponentView {
    pub id: i64,
    pub name: String,
    pub kind: String,
    pub kind_label: String,
    pub weight: i32,
    pub score: Option<f64>,
}

/// Hasil hitung satu mata kuliah.
#[derive(Serialize, Clone)]
pub struct CourseComputation {
    pub id: i64,
    pub name: String,
    pub code: Option<String>,
    pub credits: i32,
    pub lecturer: Option<String>,
    pub room: Option<String>,
    pub semester: i32,
    pub components: Vec<ComponentView>,
    pub total_weight: i32,
    pub graded_weight: i32,
    pub remaining_weight: i32,
    pub score: Option<f64>,
    pub letter: Option<String>,
    pub point: Option<f64>,
    pub predicate: Option<String>,
    pub complete: bool,
}

impl CourseComputation {
    /// Rata-rata tertimbang dari komponen yang sudah dinilai.
    pub fn from_components(course: &Course, components: &[GradeComponent]) -> Self {
        let total_weight: i32 = components.iter().map(|component| component.weight).sum();
        let graded_weight: i32 = components
            .iter()
            .filter(|component| component.score.is_some())
            .map(|component| component.weight)
            .sum();

        let weighted: f64 = components
            .iter()
            .filter_map(|component| component.score.map(|score| score * component.weight as f64))
            .sum();

        let score = if graded_weight > 0 {
            Some(round2(weighted / graded_weight as f64))
        } else {
            None
        };

        let letter = score.map(letter_for);
        let complete = !components.is_empty() && components.iter().all(|component| component.score.is_some());

        Self {
            id: course.id,
            name: course.name.clone(),
            code: course.code.clone(),
            credits: course.credits,
            lecturer: course.lecturer.clone(),
            room: course.room.clone(),
            semester: course.semester,
            components: components
                .iter()
                .map(|component| ComponentView {
                    id: component.id,
                    name: component.name.clone(),
                    kind: component.kind.slug().to_owned(),
                    kind_label: component.kind.label().to_owned(),
                    weight: component.weight,
                    score: component.score,
                })
                .collect(),
            total_weight,
            graded_weight,
            remaining_weight: total_weight - graded_weight,
            score,
            letter: letter.map(str::to_owned),
            point: letter.map(point_for),
            predicate: letter.map(|letter| predicate_for(letter).to_owned()),
            complete,
        }
    }

    /// Skor minimum pada sisa komponen agar mata kuliah ini mencapai `target`.
    ///
    /// `None` bila semua komponen sudah dinilai atau sisa bobotnya nol.
    pub fn required_score_for(&self, target: f64) -> Option<f64> {
        let score = self.score?;

        if self.remaining_weight <= 0 {
            return None;
        }

        let needed = (target * self.total_weight as f64 - score * self.graded_weight as f64)
            / self.remaining_weight as f64;

        Some(round2(needed.clamp(0.0, 100.0)))
    }
}

/// Ringkasan satu semester.
#[derive(Serialize, Clone)]
pub struct SemesterSummary {
    pub gpa: Option<f64>,
    pub credits: i32,
    pub graded_credits: i32,
    pub course_count: usize,
    pub complete_courses: usize,
    pub letter_distribution: Vec<(String, usize)>,
}

/// Hitung IP dari mata kuliah yang sudah punya nilai akhir.
pub fn summarise(courses: &[CourseComputation]) -> SemesterSummary {
    let graded: Vec<&CourseComputation> = courses.iter().filter(|course| course.point.is_some()).collect();

    let credits: i32 = courses.iter().map(|course| course.credits).sum();
    let graded_credits: i32 = graded.iter().map(|course| course.credits).sum();

    let quality: f64 = graded
        .iter()
        .map(|course| course.point.unwrap_or_default() * course.credits as f64)
        .sum();

    let gpa = if graded_credits > 0 {
        Some(round2(quality / graded_credits as f64))
    } else {
        None
    };

    let mut distribution: Vec<(String, usize)> = Vec::new();

    for course in &graded {
        if let Some(letter) = &course.letter {
            match distribution.iter_mut().find(|(name, _)| name == letter) {
                Some((_, count)) => *count += 1,
                None => distribution.push((letter.clone(), 1)),
            }
        }
    }

    distribution.sort_by(|a, b| b.0.cmp(&a.0));

    SemesterSummary {
        gpa,
        credits,
        graded_credits,
        course_count: courses.len(),
        complete_courses: courses.iter().filter(|course| course.complete).count(),
        letter_distribution: distribution,
    }
}

/// Rencana mencapai target IP semester.
#[derive(Serialize, Clone)]
pub struct TargetPlan {
    pub target: Option<f64>,
    pub current: Option<f64>,
    pub graded_credits: i32,
    pub remaining_credits: i32,
    pub required_point: Option<f64>,
    pub feasible: bool,
    pub message: String,
}

/// Hitung rata-rata bobot mutu yang dibutuhkan pada SKS yang belum dinilai.
pub fn plan_target(courses: &[CourseComputation], target: Option<f64>) -> TargetPlan {
    let summary = summarise(courses);

    let Some(target) = target else {
        return TargetPlan {
            target: None,
            current: summary.gpa,
            graded_credits: summary.graded_credits,
            remaining_credits: summary.credits - summary.graded_credits,
            required_point: None,
            feasible: false,
            message: "Tetapkan target IP semester untuk melihat rencana belajar.".to_owned(),
        };
    };

    let remaining_credits = summary.credits - summary.graded_credits;
    let earned: f64 = courses
        .iter()
        .filter_map(|course| course.point.map(|point| point * course.credits as f64))
        .sum();

    if remaining_credits <= 0 {
        let achieved = summary.gpa.unwrap_or_default();

        return TargetPlan {
            target: Some(target),
            current: summary.gpa,
            graded_credits: summary.graded_credits,
            remaining_credits: 0,
            required_point: None,
            feasible: achieved >= target,
            message: if achieved >= target {
                format!("Semua nilai sudah lengkap dan target {target:.2} tercapai.")
            } else {
                format!("Semua nilai sudah lengkap. IP akhir {achieved:.2}, di bawah target {target:.2}.")
            },
        };
    }

    let required = (target * summary.credits as f64 - earned) / remaining_credits as f64;
    let feasible = required <= 4.0;

    let message = if !feasible {
        format!(
            "Target {target:.2} sudah tidak mungkin pada semester ini. Butuh rata-rata {required:.2}, di atas batas 4,00."
        )
    } else if required <= 0.0 {
        format!("Target {target:.2} aman. Nilai yang tersisa hanya perlu dijaga di atas KKM.")
    } else {
        format!(
            "Butuh rata-rata bobot mutu {required:.2} pada {} SKS yang belum dinilai.",
            remaining_credits
        )
    };

    TargetPlan {
        target: Some(target),
        current: summary.gpa,
        graded_credits: summary.graded_credits,
        remaining_credits,
        required_point: Some(round2(required.max(0.0))),
        feasible,
        message,
    }
}

fn round2(value: f64) -> f64 {
    (value * 100.0).round() / 100.0
}

impl GradeKind {
    /// Nama stabil untuk dikirim ke frontend.
    pub fn slug(self) -> &'static str {
        match self {
            Self::Assignment => "assignment",
            Self::Quiz => "quiz",
            Self::Midterm => "midterm",
            Self::Final => "final",
            Self::Practicum => "practicum",
            Self::Other => "other",
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn letters_follow_the_scale() {
        assert_eq!(letter_for(92.0), "A");
        assert_eq!(letter_for(85.0), "A");
        assert_eq!(letter_for(84.9), "A-");
        assert_eq!(letter_for(70.0), "B");
        assert_eq!(letter_for(39.9), "E");
    }

    #[test]
    fn points_match_letters() {
        assert_eq!(point_for("A"), 4.0);
        assert_eq!(point_for("B+"), 3.3);
        assert_eq!(point_for("E"), 0.0);
    }

    #[test]
    fn summary_weights_by_credits() {
        let courses = vec![
            CourseComputation {
                id: 1,
                name: "Algoritma".into(),
                code: None,
                credits: 3,
                lecturer: None,
                room: None,
                semester: 3,
                components: Vec::new(),
                total_weight: 100,
                graded_weight: 100,
                remaining_weight: 0,
                score: Some(88.0),
                letter: Some("A".into()),
                point: Some(4.0),
                predicate: None,
                complete: true,
            },
            CourseComputation {
                id: 2,
                name: "Basis Data".into(),
                code: None,
                credits: 2,
                lecturer: None,
                room: None,
                semester: 3,
                components: Vec::new(),
                total_weight: 100,
                graded_weight: 100,
                remaining_weight: 0,
                score: Some(70.0),
                letter: Some("B".into()),
                point: Some(3.0),
                predicate: None,
                complete: true,
            },
        ];

        let summary = summarise(&courses);

        assert_eq!(summary.gpa, Some(3.6));
        assert_eq!(summary.credits, 5);
    }

    #[test]
    fn target_plan_needs_high_grades() {
        let courses = vec![CourseComputation {
            id: 1,
            name: "Jaringan".into(),
            code: None,
            credits: 3,
            lecturer: None,
            room: None,
            semester: 4,
            components: Vec::new(),
            total_weight: 100,
            graded_weight: 100,
            remaining_weight: 0,
            score: Some(60.0),
            letter: Some("C+".into()),
            point: Some(2.3),
            predicate: None,
            complete: true,
        }];

        let plan = plan_target(&courses, Some(3.5));

        assert!(plan.required_point.is_none());
        assert!(!plan.feasible);
    }
}
