import { Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Loader2, Play, Plus, Trash2 } from 'lucide-react';
import type { FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import ConfirmDelete from '../../components/ConfirmDelete';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import PageHeader from '../../components/PageHeader';
import { formatScore } from '../../lib/format';

interface QuizShowProps {
    quiz: { id: number; title: string; description: string | null; courseName: string | null };
    questions: { id: number; prompt: string; choices: string[]; correctIndex: number; explanation: string | null }[];
    attempts: { id: number; score: number; correctCount: number; totalCount: number; completedLabel: string }[];
}

const letters = ['A', 'B', 'C', 'D'];

export default function QuizShow({ quiz, questions, attempts }: QuizShowProps) {
    const form = useForm({
        prompt: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_index: '0',
        explanation: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post(`/kuis/${quiz.id}/soal`, { preserveScroll: true, onSuccess: () => form.reset() });
    };

    return (
        <AppShell title={quiz.title} breadcrumb="Kuis / Detail">
            <PageHeader
                eyebrow={quiz.courseName ?? 'Tanpa mata kuliah'}
                title={quiz.title}
                description={quiz.description ?? 'Belum ada deskripsi untuk kuis ini.'}
                actions={
                    <>
                        <Link href="/kuis" className="btn btn-secondary btn-sm">
                            <ArrowLeft className="size-3.5" />
                            Kembali
                        </Link>
                        <Link
                            href={`/kuis/${quiz.id}/kerjakan`}
                            className="btn btn-primary btn-sm"
                            aria-disabled={questions.length === 0}
                        >
                            <Play className="size-3.5" />
                            Kerjakan
                        </Link>
                    </>
                }
            />

            <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
                <div className="space-y-4">
                    <section className="surface overflow-hidden">
                        <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
                            <div>
                                <h2 className="section-title">Soal</h2>
                                <p className="mt-0.5 text-[11.5px] text-ink-400">{questions.length} soal pilihan ganda</p>
                            </div>
                            <span className="badge badge-brand">
                                <CheckCircle2 className="size-3" />
                                Kunci terlihat
                            </span>
                        </div>

                        {questions.length === 0 ? (
                            <EmptyState
                                icon={<Plus className="size-5" />}
                                title="Belum ada soal"
                                description="Tambahkan soal pertama pada formulir di bawah. Setiap soal punya empat pilihan."
                            />
                        ) : (
                            <div className="divide-y divide-line-soft">
                                {questions.map((question, index) => (
                                    <div key={question.id} className="px-5 py-4">
                                        <div className="flex items-start gap-3">
                                            <span className="tnum mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-paper text-[11px] font-bold text-ink-500">
                                                {index + 1}
                                            </span>
                                            <p className="min-w-0 flex-1 text-[13px] font-semibold text-ink-900">
                                                {question.prompt}
                                            </p>
                                            <button
                                                type="button"
                                                className="btn-icon size-7 shrink-0 text-danger hover:bg-danger-soft"
                                                onClick={() => router.delete(`/soal/${question.id}`, { preserveScroll: true })}
                                                title="Hapus soal"
                                            >
                                                <Trash2 className="size-3.5" />
                                            </button>
                                        </div>

                                        <div className="mt-3 ml-9 grid gap-1.5 sm:grid-cols-2">
                                            {question.choices.map((choice, choiceIndex) => (
                                                <div
                                                    key={choiceIndex}
                                                    className={`flex items-start gap-2 rounded-lg border px-2.5 py-1.5 text-[12px] ${
                                                        choiceIndex === question.correctIndex
                                                            ? 'border-success/30 bg-success-soft text-success'
                                                            : 'border-line text-ink-600'
                                                    }`}
                                                >
                                                    <span className="font-bold">{letters[choiceIndex]}</span>
                                                    <span className="min-w-0">{choice}</span>
                                                </div>
                                            ))}
                                        </div>

                                        {question.explanation && (
                                            <p className="mt-2.5 ml-9 rounded-lg bg-paper px-3 py-2 text-[11.5px] leading-relaxed text-ink-500">
                                                {question.explanation}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="surface p-5 sm:p-6">
                        <h2 className="section-title">Tambah soal</h2>
                        <p className="mt-0.5 text-[11.5px] text-ink-400">
                            Tulis pertanyaan, empat pilihan, lalu tandai jawaban yang benar.
                        </p>

                        <form onSubmit={submit} className="mt-4 space-y-3">
                            <Field label="Pertanyaan" name="prompt" error={form.errors.prompt}>
                                <textarea
                                    id="prompt"
                                    rows={2}
                                    className="field resize-y"
                                    placeholder="Apa fungsi utama middleware?"
                                    value={form.data.prompt}
                                    onChange={(event) => form.setData('prompt', event.target.value)}
                                />
                            </Field>

                            <div className="grid gap-3 sm:grid-cols-2">
                                {(['a', 'b', 'c', 'd'] as const).map((letter, index) => (
                                    <Field
                                        key={letter}
                                        label={`Pilihan ${letters[index]}`}
                                        name={`option_${letter}`}
                                        error={form.errors[`option_${letter}` as keyof typeof form.errors] as string | undefined}
                                    >
                                        <input
                                            id={`option_${letter}`}
                                            className="field"
                                            value={form.data[`option_${letter}` as 'option_a']}
                                            onChange={(event) =>
                                                form.setData(`option_${letter}` as 'option_a', event.target.value)
                                            }
                                        />
                                    </Field>
                                ))}
                            </div>

                            <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr]">
                                <Field label="Jawaban benar" name="correct_index" error={form.errors.correct_index}>
                                    <select
                                        id="correct_index"
                                        className="field"
                                        value={form.data.correct_index}
                                        onChange={(event) => form.setData('correct_index', event.target.value)}
                                    >
                                        {letters.map((letter, index) => (
                                            <option key={letter} value={index}>
                                                Pilihan {letter}
                                            </option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Pembahasan" name="explanation" error={form.errors.explanation}>
                                    <input
                                        id="explanation"
                                        className="field"
                                        placeholder="Alasan jawaban benar (opsional)"
                                        value={form.data.explanation}
                                        onChange={(event) => form.setData('explanation', event.target.value)}
                                    />
                                </Field>
                            </div>

                            <button type="submit" className="btn btn-primary" disabled={form.processing}>
                                {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}
                                Tambah soal
                            </button>
                        </form>
                    </section>
                </div>

                <div className="space-y-4">
                    <section className="surface p-5">
                        <h2 className="section-title text-[16px]">Riwayat percobaan</h2>

                        {attempts.length === 0 ? (
                            <p className="mt-3 text-[12px] text-ink-400">Belum ada percobaan untuk kuis ini.</p>
                        ) : (
                            <div className="mt-3 space-y-2">
                                {attempts.map((attempt) => (
                                    <Link
                                        key={attempt.id}
                                        href={`/kuis/hasil/${attempt.id}`}
                                        className="flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2 transition-colors hover:border-ink-400/40"
                                    >
                                        <div>
                                            <p className="tnum text-[13px] font-semibold text-ink-900">
                                                {formatScore(attempt.score)}%
                                            </p>
                                            <p className="text-[10.5px] text-ink-400">
                                                {attempt.correctCount}/{attempt.totalCount} benar · {attempt.completedLabel}
                                            </p>
                                        </div>
                                        <span className="text-[10.5px] font-semibold text-brand">Lihat</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="surface p-5">
                        <p className="section-title text-[16px]">Statistik</p>
                        <dl className="mt-3 space-y-2.5 text-[12.5px]">
                            <div className="flex justify-between">
                                <dt className="text-ink-400">Jumlah soal</dt>
                                <dd className="font-semibold text-ink-900">{questions.length}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-ink-400">Percobaan</dt>
                                <dd className="font-semibold text-ink-900">{attempts.length}</dd>
                            </div>
                            <div className="flex justify-between">
                                <dt className="text-ink-400">Skor terbaik</dt>
                                <dd className="font-semibold text-ink-900">
                                    {attempts.length > 0
                                        ? `${formatScore(Math.max(...attempts.map((attempt) => attempt.score)))}%`
                                        : '—'}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    <div className="flex justify-end">
                        <ConfirmDelete
                            url={`/kuis/${quiz.id}`}
                            title="Hapus kuis ini?"
                            message="Semua soal dan riwayat percobaan pada kuis ini akan ikut terhapus."
                            trigger={
                                <>
                                    <Trash2 className="size-3.5" />
                                    Hapus kuis
                                </>
                            }
                        />
                    </div>
                </div>
            </div>
        </AppShell>
    );
}
