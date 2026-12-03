import { Link } from '@inertiajs/react';
import { ArrowRight, BookOpenText, FolderClosed, ListChecks, Plus } from 'lucide-react';

import AppShell from '../../components/AppShell';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { formatNumber, formatScore, LETTER_TONE } from '../../lib/format';

interface CourseCard {
    id: number;
    name: string;
    code: string | null;
    credits: number;
    lecturer: string | null;
    room: string | null;
    semester: number;
    score: number | null;
    letter: string | null;
    point: number | null;
    predicate: string | null;
    components: number;
    taskOpen: number;
    taskDone: number;
    documents: number;
}

interface CoursesIndexProps {
    courses: CourseCard[];
    semesters: number[];
    stats: { courseCount: number; credits: number; semesterCount: number };
}

export default function CoursesIndex({ courses, stats }: CoursesIndexProps) {
    const grouped = courses.reduce<Record<number, CourseCard[]>>((groups, course) => {
        groups[course.semester] = [...(groups[course.semester] ?? []), course];

        return groups;
    }, {});

    return (
        <AppShell title="Mata kuliah" breadcrumb="Mata kuliah">
            <PageHeader
                eyebrow="Semester berjalan"
                title="Mata kuliah"
                description={`${stats.courseCount} mata kuliah · ${stats.credits} SKS. Kelola komponen nilai dari halaman detail tiap mata kuliah.`}
                actions={
                    <Link href="/mata-kuliah/baru" className="btn btn-primary btn-sm">
                        <Plus className="size-3.5" />
                        Mata kuliah
                    </Link>
                }
            />

            {courses.length === 0 ? (
                <div className="surface">
                    <EmptyState
                        icon={<BookOpenText className="size-5" />}
                        title="Belum ada mata kuliah"
                        description="Tambahkan mata kuliah yang sedang kamu ambil. Komponen nilai dan tugas akan terhubung ke sini."
                        action={
                            <Link href="/mata-kuliah/baru" className="btn btn-primary btn-sm">
                                <Plus className="size-3.5" />
                                Tambah mata kuliah
                            </Link>
                        }
                    />
                </div>
            ) : (
                Object.entries(grouped)
                    .sort(([a], [b]) => Number(b) - Number(a))
                    .map(([semester, items]) => (
                        <section key={semester} className="mb-6">
                            <div className="mb-2.5 flex items-center gap-3">
                                <p className="eyebrow">Semester {semester}</p>
                                <span className="h-px flex-1 bg-line" />
                                <p className="text-[11px] text-ink-400">
                                    {items.reduce((total, course) => total + course.credits, 0)} SKS
                                </p>
                            </div>

                            <div className="grid gap-3 sm:grid-cols-2">
                                {items.map((course) => (
                                    <Link
                                        key={course.id}
                                        href={`/mata-kuliah/${course.id}`}
                                        className="surface group flex flex-col p-5 transition-colors hover:border-ink-400/40"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="truncate text-[14.5px] font-semibold text-ink-900 group-hover:text-brand">
                                                    {course.name}
                                                </p>
                                                <p className="mt-1 text-[11.5px] text-ink-400">
                                                    {course.code ?? 'Tanpa kode'} · {course.credits} SKS
                                                </p>
                                            </div>

                                            {course.letter ? (
                                                <span className={`badge ${LETTER_TONE[course.letter] ?? 'badge-neutral'} shrink-0`}>
                                                    {course.letter} · {formatNumber(course.point, 1)}
                                                </span>
                                            ) : (
                                                <span className="badge badge-neutral shrink-0">Belum dinilai</span>
                                            )}
                                        </div>

                                        <p className="mt-2 truncate text-[11.5px] text-ink-500">
                                            {course.lecturer ?? 'Dosen belum diisi'}
                                            {course.room ? ` · ${course.room}` : ''}
                                        </p>

                                        <div className="mt-4">
                                            <div className="flex items-end justify-between">
                                                <p className="tnum font-display text-[24px] leading-none">
                                                    {formatScore(course.score)}
                                                </p>
                                                <p className="text-[10.5px] text-ink-400">
                                                    {course.components} komponen ·{' '}
                                                    {course.predicate ?? 'lengkapi nilai'}
                                                </p>
                                            </div>
                                            <div className="track mt-2">
                                                <div
                                                    className="track-bar"
                                                    style={{ width: `${course.score ?? 0}%` }}
                                                />
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center gap-4 border-t border-line-soft pt-3 text-[11px] text-ink-400">
                                            <span className="inline-flex items-center gap-1.5">
                                                <ListChecks className="size-3.5" />
                                                {course.taskOpen} terbuka
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <FolderClosed className="size-3.5" />
                                                {course.documents} materi
                                            </span>
                                            <ArrowRight className="ml-auto size-3.5 transition-transform group-hover:translate-x-0.5" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </section>
                    ))
            )}
        </AppShell>
    );
}
