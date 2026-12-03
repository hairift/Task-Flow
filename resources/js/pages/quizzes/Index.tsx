import { Link } from '@inertiajs/react';
import { ClipboardCheck, Plus, Sparkles, Target } from 'lucide-react';

import AppShell from '../../components/AppShell';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { formatScore } from '../../lib/format';

interface QuizCard {
    id: number;
    title: string;
    description: string | null;
    courseName: string | null;
    questions: number;
    attempts: number;
    best: number | null;
    lastAttempt: number | null;
}

interface QuizzesIndexProps {
    quizzes: QuizCard[];
    stats: { count: number; attempts: number; average: number | null; questions: number };
    courses: { id: number; name: string }[];
}

export default function QuizzesIndex({ quizzes, stats }: QuizzesIndexProps) {
    return (
        <AppShell title="Kuis latihan" breadcrumb="Kuis latihan">
            <PageHeader
                eyebrow="Latihan mandiri"
                title="Kuis latihan"
                description="Buat soal pilihan ganda dari materi kuliah, kerjakan berulang, lalu baca pembahasannya."
                actions={
                    <Link href="/kuis/baru" className="btn btn-primary btn-sm">
                        <Plus className="size-3.5" />
                        Kuis baru
                    </Link>
                }
            />

            <div className="grid gap-3 sm:grid-cols-3">
                <div className="surface p-5">
                    <p className="eyebrow">Kuis tersimpan</p>
                    <p className="tnum mt-2.5 font-display text-[30px] leading-none">{stats.count}</p>
                    <p className="mt-1.5 text-[11.5px] text-ink-500">{stats.questions} soal total</p>
                </div>
                <div className="surface p-5">
                    <p className="eyebrow">Percobaan selesai</p>
                    <p className="tnum mt-2.5 font-display text-[30px] leading-none">{stats.attempts}</p>
                    <p className="mt-1.5 text-[11.5px] text-ink-500">Seluruh kuis</p>
                </div>
                <div className="surface p-5">
                    <p className="eyebrow">Rata-rata skor</p>
                    <p className="tnum mt-2.5 font-display text-[30px] leading-none">
                        {stats.average !== null ? `${Math.round(stats.average)}%` : '—'}
                    </p>
                    <div className="track mt-2.5">
                        <div className="track-bar" style={{ width: `${stats.average ?? 0}%` }} />
                    </div>
                </div>
            </div>

            <div className="mt-4">
                {quizzes.length === 0 ? (
                    <div className="surface">
                        <EmptyState
                            icon={<ClipboardCheck className="size-5" />}
                            title="Belum ada kuis"
                            description="Mulai dari satu materi, tulis empat pilihan jawaban per soal, lalu tandai jawaban yang benar."
                            action={
                                <Link href="/kuis/baru" className="btn btn-primary btn-sm">
                                    <Plus className="size-3.5" />
                                    Buat kuis pertama
                                </Link>
                            }
                        />
                    </div>
                ) : (
                    <div className="grid gap-3 sm:grid-cols-2">
                        {quizzes.map((quiz) => (
                            <div key={quiz.id} className="surface flex flex-col p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <Link
                                            href={`/kuis/${quiz.id}`}
                                            className="line-clamp-2 text-[14px] font-semibold text-ink-900 hover:text-brand"
                                        >
                                            {quiz.title}
                                        </Link>
                                        <p className="mt-1 text-[11.5px] text-ink-400">
                                            {quiz.courseName ?? 'Tanpa mata kuliah'} · {quiz.questions} soal
                                        </p>
                                    </div>
                                    {quiz.best !== null ? (
                                        <span className="badge badge-success shrink-0">{formatScore(quiz.best)}%</span>
                                    ) : (
                                        <span className="badge badge-neutral shrink-0">Belum dicoba</span>
                                    )}
                                </div>

                                {quiz.description && (
                                    <p className="mt-2.5 line-clamp-2 text-[11.5px] leading-relaxed text-ink-500">
                                        {quiz.description}
                                    </p>
                                )}

                                <div className="mt-4 flex items-center gap-2 border-t border-line-soft pt-3 text-[10.5px] text-ink-400">
                                    <span className="inline-flex items-center gap-1">
                                        <Target className="size-3" />
                                        {quiz.attempts} percobaan
                                    </span>
                                    {quiz.lastAttempt !== null && <span>· terakhir {formatScore(quiz.lastAttempt)}%</span>}
                                </div>

                                <div className="mt-3 flex gap-2">
                                    <Link href={`/kuis/${quiz.id}`} className="btn btn-secondary btn-sm flex-1 justify-center">
                                        Kelola
                                    </Link>
                                    <Link
                                        href={`/kuis/${quiz.id}/kerjakan`}
                                        className="btn btn-primary btn-sm flex-1 justify-center"
                                        aria-disabled={quiz.questions === 0}
                                    >
                                        <Sparkles className="size-3.5" />
                                        Kerjakan
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AppShell>
    );
}
