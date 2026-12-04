import { Link } from '@inertiajs/react';
import { ArrowUpRight, Calculator, GraduationCap, Info, Target, TrendingUp } from 'lucide-react';
import { useState } from 'react';

import AppShell from '../../components/AppShell';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { formatNumber, formatScore, LETTER_TONE } from '../../lib/format';
import type { CourseComputation } from '../../types';

interface Summary {
    gpa: number | null;
    credits: number;
    graded_credits: number;
    course_count: number;
    complete_courses: number;
    letter_distribution: [string, number][];
}

interface GradesIndexProps {
    courses: CourseComputation[];
    summary: Summary;
    cumulative: Summary;
    plan: {
        target: number | null;
        current: number | null;
        graded_credits: number;
        remaining_credits: number;
        required_point: number | null;
        feasible: boolean;
        message: string;
    };
    semesters: number[];
    selectedSemester: number;
    allCourses: CourseComputation[];
}

export default function GradesIndex({
    courses,
    summary,
    cumulative,
    plan,
    semesters,
    selectedSemester,
}: GradesIndexProps) {
    const [open, setOpen] = useState<number | null>(courses[0]?.id ?? null);

    const target = plan.target ?? 0;

    return (
        <AppShell title="Nilai & IP" breadcrumb="Nilai & IP">
            <PageHeader
                eyebrow="Kalkulator nilai"
                title="Nilai & indeks prestasi"
                description="Skor akhir dihitung dari rata-rata tertimbang komponen yang sudah dinilai. Huruf mutu mengikuti skala 85/80/75/70/65/60/55/40."
                actions={
                    <Link href="/mata-kuliah" className="btn btn-secondary btn-sm">
                        Kelola mata kuliah
                        <ArrowUpRight className="size-3.5" />
                    </Link>
                }
            />

            <div className="flex flex-wrap items-center gap-1.5">
                {semesters.length === 0 && <span className="text-[12px] text-ink-400">Belum ada semester.</span>}

                {semesters.map((semester) => (
                    <Link
                        key={semester}
                        href={`/nilai?semester=${semester}`}
                        className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                            semester === selectedSemester
                                ? 'bg-ink-950 text-white'
                                : 'border border-line bg-surface text-ink-500 hover:border-ink-400/40 hover:text-ink-900'
                        }`}
                        preserveScroll
                    >
                        Semester {semester}
                    </Link>
                ))}
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div className="surface p-5">
                    <div className="flex items-start justify-between">
                        <p className="eyebrow">IP semester {selectedSemester}</p>
                        <GraduationCap className="size-4 text-ink-400" />
                    </div>
                    <p className="tnum mt-3 font-display text-[34px] leading-none">
                        {summary.gpa !== null ? formatNumber(summary.gpa) : '—'}
                    </p>
                    <p className="mt-2 text-[11.5px] text-ink-500">
                        {summary.complete_courses}/{summary.course_count} nilai lengkap
                    </p>
                </div>

                <div className="surface p-5">
                    <div className="flex items-start justify-between">
                        <p className="eyebrow">IP kumulatif</p>
                        <TrendingUp className="size-4 text-ink-400" />
                    </div>
                    <p className="tnum mt-3 font-display text-[34px] leading-none">
                        {cumulative.gpa !== null ? formatNumber(cumulative.gpa) : '—'}
                    </p>
                    <p className="mt-2 text-[11.5px] text-ink-500">
                        {cumulative.graded_credits} dari {cumulative.credits} SKS ternilai
                    </p>
                </div>

                <div className="surface p-5">
                    <div className="flex items-start justify-between">
                        <p className="eyebrow">Target semester</p>
                        <Target className="size-4 text-ink-400" />
                    </div>
                    <p className="tnum mt-3 font-display text-[34px] leading-none">
                        {plan.target !== null ? formatNumber(plan.target) : '—'}
                    </p>
                    <p className="mt-2 text-[11.5px] text-ink-500">
                        {plan.remaining_credits > 0 ? `${plan.remaining_credits} SKS belum dinilai` : 'Semua SKS ternilai'}
                    </p>
                </div>

                <div className="surface p-5">
                    <div className="flex items-start justify-between">
                        <p className="eyebrow">Bobot mutu dibutuhkan</p>
                        <Calculator className="size-4 text-ink-400" />
                    </div>
                    <p className={`tnum mt-3 font-display text-[34px] leading-none ${plan.feasible ? '' : 'text-danger'}`}>
                        {plan.required_point !== null ? formatNumber(plan.required_point) : '—'}
                    </p>
                    <p className="mt-2 text-[11.5px] text-ink-500">
                        {plan.required_point === null
                            ? 'Tidak ada SKS tersisa'
                            : plan.feasible
                              ? 'Masih mungkin dicapai'
                              : 'Di luar batas 4,00'}
                    </p>
                </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-[1.55fr_1fr]">
                <section className="surface overflow-hidden">
                    <div className="border-b border-line-soft px-5 py-4">
                        <h2 className="section-title">Rincian per mata kuliah</h2>
                        <p className="mt-0.5 text-[11.5px] text-ink-400">
                            Klik baris untuk melihat komponen penilaian.
                        </p>
                    </div>

                    {courses.length === 0 ? (
                        <EmptyState
                            icon={<GraduationCap className="size-5" />}
                            title="Belum ada mata kuliah di semester ini"
                            description="Tambahkan mata kuliah dan komponen nilainya untuk melihat proyeksi IP."
                            action={
                                <Link href="/mata-kuliah/baru" className="btn btn-secondary btn-sm">
                                    Tambah mata kuliah
                                </Link>
                            }
                        />
                    ) : (
                        <div className="divide-y divide-line-soft">
                            {courses.map((course) => {
                                const expanded = open === course.id;

                                return (
                                    <div key={course.id}>
                                        <button
                                            type="button"
                                            onClick={() => setOpen(expanded ? null : course.id)}
                                            className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition-colors hover:bg-paper/60"
                                        >
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-[13px] font-semibold text-ink-900">
                                                    {course.name}
                                                </p>
                                                <p className="mt-0.5 text-[11px] text-ink-400">
                                                    {course.credits} SKS · {course.components.length} komponen ·{' '}
                                                    {course.complete ? 'lengkap' : `${course.remaining_weight}% bobot tersisa`}
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <p className="tnum text-[13px] font-semibold text-ink-900">
                                                    {formatScore(course.score)}
                                                </p>
                                                <p className="text-[10.5px] text-ink-400">
                                                    {course.predicate ?? 'belum ada nilai'}
                                                </p>
                                            </div>

                                            {course.letter ? (
                                                <span className={`badge ${LETTER_TONE[course.letter] ?? 'badge-neutral'} w-12 justify-center`}>
                                                    {course.letter}
                                                </span>
                                            ) : (
                                                <span className="badge badge-neutral w-12 justify-center">—</span>
                                            )}
                                        </button>

                                        {expanded && (
                                            <div className="bg-paper/40 px-5 pb-4">
                                                {course.components.length === 0 ? (
                                                    <p className="py-2 text-[12px] text-ink-400">
                                                        Belum ada komponen nilai.{' '}
                                                        <Link href={`/mata-kuliah/${course.id}`} className="link">
                                                            Tambahkan
                                                        </Link>
                                                    </p>
                                                ) : (
                                                    <div className="overflow-x-auto">
                                                        <table className="table-base min-w-[420px]">
                                                            <thead>
                                                                <tr>
                                                                    <th className="pt-3">Komponen</th>
                                                                    <th className="pt-3">Jenis</th>
                                                                    <th className="pt-3 text-right">Bobot</th>
                                                                    <th className="pt-3 text-right">Nilai</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {course.components.map((component) => (
                                                                    <tr key={component.id}>
                                                                        <td className="font-medium text-ink-800">
                                                                            {component.name}
                                                                        </td>
                                                                        <td className="text-[12px] text-ink-500">
                                                                            {component.kind_label}
                                                                        </td>
                                                                        <td className="tnum text-right">
                                                                            {component.weight}%
                                                                        </td>
                                                                        <td className="tnum text-right font-semibold">
                                                                            {component.score !== null
                                                                                ? formatScore(component.score)
                                                                                : '—'}
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                        </table>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                <div className="space-y-4">
                    <section className="surface p-5">
                        <div className="flex items-center justify-between">
                            <h2 className="section-title">Rencana target</h2>
                            <Target className="size-4 text-ink-400" />
                        </div>

                        {plan.target !== null && (
                            <div className="mt-4">
                                <div className="flex items-end justify-between">
                                    <p className="tnum font-display text-[26px] leading-none">
                                        {plan.current !== null ? formatNumber(plan.current) : '—'}
                                    </p>
                                    <p className="text-[11.5px] text-ink-400">dari target {formatNumber(target)}</p>
                                </div>
                                <div className="track mt-3">
                                    <div
                                        className={`track-bar ${plan.feasible ? '' : 'bg-danger'}`}
                                        style={{ width: `${Math.min(100, ((plan.current ?? 0) / Math.max(target, 0.01)) * 100)}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        <p className="mt-4 flex items-start gap-2 text-[12px] leading-relaxed text-ink-500">
                            <Info className="mt-0.5 size-3.5 shrink-0 text-ink-400" />
                            {plan.message}
                        </p>

                        <Link href="/profil" className="btn btn-secondary btn-sm mt-4 w-full">
                            Atur target IP
                        </Link>
                    </section>

                    <section className="surface p-5">
                        <h2 className="section-title">Sebaran huruf mutu</h2>

                        {summary.letter_distribution.length === 0 ? (
                            <p className="mt-3 text-[12px] text-ink-400">Belum ada nilai yang lengkap.</p>
                        ) : (
                            <div className="mt-4 space-y-2.5">
                                {summary.letter_distribution.map(([letter, count]) => (
                                    <div key={letter} className="flex items-center gap-3">
                                        <span className={`badge ${LETTER_TONE[letter] ?? 'badge-neutral'} w-10 justify-center`}>
                                            {letter}
                                        </span>
                                        <div className="track flex-1">
                                            <div
                                                className="track-bar"
                                                style={{
                                                    width: `${(count / Math.max(1, summary.graded_credits)) * 100 * 3}%`,
                                                }}
                                            />
                                        </div>
                                        <span className="tnum w-6 text-right text-[11.5px] text-ink-500">{count}</span>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="mt-4 border-t border-line-soft pt-3 text-[11px] leading-relaxed text-ink-400">
                            IP = Σ (bobot mutu × SKS) ÷ Σ SKS yang sudah dinilai.
                        </div>
                    </section>
                </div>
            </div>
        </AppShell>
    );
}
