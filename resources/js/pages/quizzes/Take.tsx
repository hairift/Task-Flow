import { Link, router } from '@inertiajs/react';
import { ArrowLeft, Check, Loader2, Send } from 'lucide-react';
import { useMemo, useState } from 'react';

import AppShell from '../../components/AppShell';
import PageHeader from '../../components/PageHeader';

interface TakeProps {
    quiz: { id: number; title: string; description: string | null };
    questions: { id: number; prompt: string; choices: string[] }[];
}

const letters = ['A', 'B', 'C', 'D'];

export default function QuizTake({ quiz, questions }: TakeProps) {
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [busy, setBusy] = useState(false);

    const answered = useMemo(() => Object.keys(answers).length, [answers]);
    const progress = questions.length === 0 ? 0 : Math.round((answered / questions.length) * 100);

    const choose = (questionId: number, index: number) => {
        setAnswers((current) => ({ ...current, [questionId]: String(index) }));
    };

    const submit = () => {
        setBusy(true);
        router.post(`/kuis/${quiz.id}/kerjakan`, { answer: answers }, { onFinish: () => setBusy(false) });
    };

    return (
        <AppShell title={`Kerjakan · ${quiz.title}`} breadcrumb="Kuis / Kerjakan">
            <PageHeader
                eyebrow="Mode latihan"
                title={quiz.title}
                description={
                    quiz.description ??
                    'Pilih satu jawaban untuk setiap soal. Pembahasan muncul setelah kuis dikumpulkan.'
                }
                actions={
                    <Link href={`/kuis/${quiz.id}`} className="btn btn-secondary btn-sm">
                        <ArrowLeft className="size-3.5" />
                        Keluar
                    </Link>
                }
            />

            <div className="sticky top-16 z-10 -mx-4 mb-4 border-b border-line bg-paper/90 px-4 py-2.5 backdrop-blur-md sm:-mx-7 sm:px-7">
                <div className="mx-auto flex max-w-[1180px] items-center gap-3">
                    <span className="tnum text-[11.5px] font-semibold text-ink-500">
                        {answered}/{questions.length} terjawab
                    </span>
                    <div className="track flex-1">
                        <div className="track-bar" style={{ width: `${progress}%` }} />
                    </div>
                    <span className="tnum text-[11.5px] font-semibold text-ink-500">{progress}%</span>
                </div>
            </div>

            <div className="space-y-3">
                {questions.map((question, index) => (
                    <section key={question.id} className="surface p-5 sm:p-6">
                        <div className="flex items-start gap-3">
                            <span className="tnum mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-paper text-[11px] font-bold text-ink-500">
                                {index + 1}
                            </span>
                            <p className="text-[13.5px] font-semibold leading-relaxed text-ink-900">{question.prompt}</p>
                        </div>

                        <div className="mt-4 ml-9 grid gap-2 sm:grid-cols-2">
                            {question.choices.map((choice, choiceIndex) => {
                                const selected = answers[question.id] === String(choiceIndex);

                                return (
                                    <button
                                        key={choiceIndex}
                                        type="button"
                                        onClick={() => choose(question.id, choiceIndex)}
                                        className={`flex items-start gap-2.5 rounded-xl border px-3 py-2.5 text-left text-[12.5px] transition-colors ${
                                            selected
                                                ? 'border-brand bg-brand-50/70 text-ink-900'
                                                : 'border-line text-ink-600 hover:border-ink-400/50 hover:bg-paper/60'
                                        }`}
                                    >
                                        <span
                                            className={`flex size-5 shrink-0 items-center justify-center rounded-md text-[10.5px] font-bold ${
                                                selected ? 'bg-brand text-white' : 'bg-paper text-ink-500'
                                            }`}
                                        >
                                            {selected ? <Check className="size-3" strokeWidth={3} /> : letters[choiceIndex]}
                                        </span>
                                        <span className="min-w-0">{choice}</span>
                                    </button>
                                );
                            })}
                        </div>
                    </section>
                ))}
            </div>

            <div className="surface mt-4 flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p className="text-[13px] font-semibold text-ink-900">
                        {answered === questions.length ? 'Semua soal terjawab' : `${questions.length - answered} soal belum dijawab`}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-ink-400">
                        Jawaban kosong dihitung salah, tetapi kuis tetap bisa dikumpulkan.
                    </p>
                </div>
                <button type="button" onClick={submit} className="btn btn-primary" disabled={busy || questions.length === 0}>
                    {busy ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
                    Kumpulkan jawaban
                </button>
            </div>
        </AppShell>
    );
}
