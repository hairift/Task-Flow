import { Link } from '@inertiajs/react';
import { ArrowRight, Check, RotateCcw, X } from 'lucide-react';

import AppShell from '../../components/AppShell';
import PageHeader from '../../components/PageHeader';
import { formatScore } from '../../lib/format';

interface ResultProps {
    quiz: { id: number; title: string };
    attempt: { id: number; score: number; correctCount: number; totalCount: number; completedLabel: string };
    items: {
        id: number;
        prompt: string;
        choices: string[];
        correctIndex: number;
        selectedIndex: number | null;
        isCorrect: boolean;
        explanation: string | null;
    }[];
}

const letters = ['A', 'B', 'C', 'D'];

export default function QuizResult({ quiz, attempt, items }: ResultProps) {
    const good = attempt.score >= 75;

    return (
        <AppShell title={`Hasil · ${quiz.title}`} breadcrumb="Kuis / Hasil">
            <PageHeader
                eyebrow={attempt.completedLabel}
                title="Hasil latihan"
                description={`${quiz.title} · ${attempt.correctCount} dari ${attempt.totalCount} soal benar.`}
                actions={
                    <>
                        <Link href={`/kuis/${quiz.id}`} className="btn btn-secondary btn-sm">
                            Kembali ke kuis
                        </Link>
                        <Link href={`/kuis/${quiz.id}/kerjakan`} className="btn btn-primary btn-sm">
                            <RotateCcw className="size-3.5" />
                            Ulangi
                        </Link>
                    </>
                }
            />

            <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
                <section className="surface flex flex-col justify-between p-6">
                    <div>
                        <p className="eyebrow">Skor akhir</p>
                        <p className="tnum mt-3 font-display text-[56px] leading-none">
                            {formatScore(attempt.score)}
                            <span className="text-[24px] text-ink-400">%</span>
                        </p>

                        <div className="track mt-4 h-2">
                            <div
                                className={`track-bar h-2 ${good ? '' : 'bg-warning'}`}
                                style={{ width: `${attempt.score}%` }}
                            />
                        </div>

                        <p className="mt-4 text-[12.5px] leading-relaxed text-ink-500">
                            {good
                                ? 'Pemahamanmu sudah kuat. Ulangi seminggu sebelum ujian agar tetap segar.'
                                : 'Baca pembahasan pada jawaban yang salah, lalu ulangi kuis ini setelah meninjau materi.'}
                        </p>
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-line px-3 py-2.5">
                            <p className="text-[10.5px] text-ink-400">Benar</p>
                            <p className="tnum mt-0.5 text-[18px] font-semibold text-success">{attempt.correctCount}</p>
                        </div>
                        <div className="rounded-xl border border-line px-3 py-2.5">
                            <p className="text-[10.5px] text-ink-400">Salah</p>
                            <p className="tnum mt-0.5 text-[18px] font-semibold text-danger">
                                {attempt.totalCount - attempt.correctCount}
                            </p>
                        </div>
                    </div>
                </section>

                <section className="surface overflow-hidden">
                    <div className="border-b border-line-soft px-5 py-4">
                        <h2 className="section-title">Pembahasan</h2>
                        <p className="mt-0.5 text-[11.5px] text-ink-400">Jawaban benar ditandai hijau, jawabanmu ditandai biru.</p>
                    </div>

                    <div className="divide-y divide-line-soft">
                        {items.map((item, index) => (
                            <div key={item.id} className="px-5 py-4">
                                <div className="flex items-start gap-3">
                                    <span
                                        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md ${
                                            item.isCorrect ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
                                        }`}
                                    >
                                        {item.isCorrect ? <Check className="size-3.5" strokeWidth={3} /> : <X className="size-3.5" strokeWidth={3} />}
                                    </span>
                                    <p className="min-w-0 flex-1 text-[13px] font-semibold text-ink-900">
                                        {index + 1}. {item.prompt}
                                    </p>
                                </div>

                                <div className="mt-3 ml-9 space-y-1.5">
                                    {item.choices.map((choice, choiceIndex) => {
                                        const isCorrect = choiceIndex === item.correctIndex;
                                        const isSelected = choiceIndex === item.selectedIndex;

                                        return (
                                            <div
                                                key={choiceIndex}
                                                className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[12px] ${
                                                    isCorrect
                                                        ? 'border-success/30 bg-success-soft text-success'
                                                        : isSelected
                                                          ? 'border-danger/30 bg-danger-soft text-danger'
                                                          : 'border-line text-ink-600'
                                                }`}
                                            >
                                                <span className="font-bold">{letters[choiceIndex]}</span>
                                                <span className="min-w-0">{choice}</span>
                                                {isSelected && <span className="ml-auto text-[10px] font-semibold">jawabanmu</span>}
                                            </div>
                                        );
                                    })}
                                </div>

                                {item.explanation && (
                                    <p className="mt-2.5 ml-9 rounded-lg bg-paper px-3 py-2 text-[11.5px] leading-relaxed text-ink-500">
                                        {item.explanation}
                                    </p>
                                )}

                                {item.selectedIndex === null && (
                                    <p className="mt-2 ml-9 text-[11px] font-medium text-ink-400">Tidak dijawab.</p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            </div>

            <div className="mt-4 flex justify-end">
                <Link href="/kuis" className="btn btn-secondary btn-sm">
                    Semua kuis
                    <ArrowRight className="size-3.5" />
                </Link>
            </div>
        </AppShell>
    );
}
