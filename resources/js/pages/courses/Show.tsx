import { Link, router, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpenText,
    ClipboardCheck,
    FolderClosed,
    ListChecks,
    Loader2,
    Pencil,
    Plus,
    Trash2,
    X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import EmptyState from '../../components/EmptyState';
import Field from '../../components/Field';
import PageHeader from '../../components/PageHeader';
import TaskRow from '../../components/TaskRow';
import { formatNumber, formatScore, LETTER_TONE } from '../../lib/format';
import type { CourseComputation, TaskItem } from '../../types';

interface CourseShowProps {
    course: {
        id: number;
        name: string;
        code: string | null;
        credits: number;
        lecturer: string | null;
        room: string | null;
        semester: number;
        note: string | null;
    };
    computation: CourseComputation;
    tasks: TaskItem[];
    documents: { id: number; title: string; kind: string; size: string; createdAt: string }[];
    quizzes: { id: number; title: string; description: string | null }[];
}

const kinds = [
    { value: 'assignment', label: 'Tugas' },
    { value: 'quiz', label: 'Kuis' },
    { value: 'midterm', label: 'UTS' },
    { value: 'final', label: 'UAS' },
    { value: 'practicum', label: 'Praktikum' },
    { value: 'other', label: 'Lainnya' },
];

export default function CourseShow({ course, computation, tasks, documents, quizzes }: CourseShowProps) {
    const [editing, setEditing] = useState<number | null>(null);

    const form = useForm({
        name: '',
        kind: 'assignment',
        weight: '20',
        score: '',
    });

    const startEdit = (component: CourseComputation['components'][number]) => {
        setEditing(component.id);
        form.setData({
            name: component.name,
            kind: component.kind,
            weight: String(component.weight),
            score: component.score !== null ? String(component.score) : '',
        });
        form.clearErrors();
    };

    const reset = () => {
        setEditing(null);
        form.reset();
        form.clearErrors();
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        const options = { preserveScroll: true, onSuccess: () => reset() };

        if (editing) {
            form.put(`/komponen/${editing}`, options);
        } else {
            form.post(`/mata-kuliah/${course.id}/komponen`, options);
        }
    };

    const openTasks = tasks.filter((task) => task.status !== 'done');

    return (
        <AppShell title={course.name} breadcrumb="Mata kuliah / Detail">
            <PageHeader
                eyebrow={`Semester ${course.semester} · ${course.credits} SKS`}
                title={course.name}
                description={
                    course.lecturer
                        ? `${course.lecturer}${course.room ? ` · ${course.room}` : ''}`
                        : 'Lengkapi data dosen dan ruang dari halaman ubah.'
                }
                actions={
                    <>
                        <Link href="/mata-kuliah" className="btn btn-secondary btn-sm">
                            <ArrowLeft className="size-3.5" />
                            Kembali
                        </Link>
                        <Link href={`/mata-kuliah/${course.id}/ubah`} className="btn btn-primary btn-sm">
                            <Pencil className="size-3.5" />
                            Ubah
                        </Link>
                    </>
                }
            />

            <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
                <div className="min-w-0 space-y-4">
                    <section className="surface overflow-hidden">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-5 py-4">
                            <div>
                                <h2 className="section-title">Komponen nilai</h2>
                                <p className="mt-0.5 text-[11.5px] text-ink-400">
                                    Bobot terpakai {computation.graded_weight}% dari {computation.total_weight}%
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                {computation.letter ? (
                                    <span className={`badge ${LETTER_TONE[computation.letter] ?? 'badge-neutral'}`}>
                                        {computation.letter} · {formatNumber(computation.point, 1)}
                                    </span>
                                ) : (
                                    <span className="badge badge-neutral">Belum dinilai</span>
                                )}
                                <span className="tnum font-display text-[22px] leading-none">
                                    {formatScore(computation.score)}
                                </span>
                            </div>
                        </div>

                        {computation.components.length === 0 ? (
                            <EmptyState
                                icon={<Plus className="size-5" />}
                                title="Belum ada komponen nilai"
                                description="Tambahkan tugas, UTS, dan UAS beserta bobotnya agar IP bisa dihitung."
                            />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="table-base sm:min-w-[520px]">
                                    <thead>
                                        <tr>
                                            <th className="pl-5">Komponen</th>
                                            <th className="hidden sm:table-cell">Jenis</th>
                                            <th className="text-right">Bobot</th>
                                            <th className="text-right">Nilai</th>
                                            <th className="pr-5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {computation.components.map((component) => (
                                            <tr key={component.id}>
                                                <td className="pl-5 font-semibold text-ink-900">{component.name}</td>
                                                <td className="hidden sm:table-cell">
                                                    <span className="badge badge-neutral">{component.kind_label}</span>
                                                </td>
                                                <td className="tnum text-right">{component.weight}%</td>
                                                <td className="tnum text-right font-semibold">
                                                    {component.score !== null ? formatScore(component.score) : '—'}
                                                </td>
                                                <td className="pr-5">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <button
                                                            type="button"
                                                            className="btn-icon size-8"
                                                            onClick={() => startEdit(component)}
                                                            title="Ubah komponen"
                                                        >
                                                            <Pencil className="size-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="btn-icon size-8 text-danger hover:bg-danger-soft"
                                                            onClick={() => router.delete(`/komponen/${component.id}`, { preserveScroll: true })}
                                                            title="Hapus komponen"
                                                        >
                                                            <Trash2 className="size-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                </table>
                            </div>
                        )}

                        <div className="border-t border-line-soft bg-paper/40 px-5 py-4">
                            <div className="mb-3 flex items-center justify-between">
                                <p className="text-[12.5px] font-semibold text-ink-700">
                                    {editing ? 'Ubah komponen' : 'Tambah komponen'}
                                </p>
                                {editing && (
                                    <button
                                        type="button"
                                        onClick={reset}
                                        className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-ink-400 hover:text-ink-900"
                                    >
                                        <X className="size-3.5" />
                                        Batal
                                    </button>
                                )}
                            </div>

                            <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1.4fr_1fr_0.7fr_0.7fr_auto]">
                                <Field label="Nama" name="component-name" error={form.errors.name}>
                                    <input
                                        id="component-name"
                                        className="field"
                                        placeholder="UTS"
                                        value={form.data.name}
                                        onChange={(event) => form.setData('name', event.target.value)}
                                    />
                                </Field>

                                <Field label="Jenis" name="component-kind" error={form.errors.kind}>
                                    <select
                                        id="component-kind"
                                        className="field"
                                        value={form.data.kind}
                                        onChange={(event) => form.setData('kind', event.target.value)}
                                    >
                                        {kinds.map((kind) => (
                                            <option key={kind.value} value={kind.value}>
                                                {kind.label}
                                            </option>
                                        ))}
                                    </select>
                                </Field>

                                <Field label="Bobot" name="component-weight" error={form.errors.weight}>
                                    <input
                                        id="component-weight"
                                        type="number"
                                        min={1}
                                        max={100}
                                        className="field"
                                        value={form.data.weight}
                                        onChange={(event) => form.setData('weight', event.target.value)}
                                    />
                                </Field>

                                <Field label="Nilai" name="component-score" error={form.errors.score}>
                                    <input
                                        id="component-score"
                                        type="number"
                                        min={0}
                                        max={100}
                                        step="0.01"
                                        className="field"
                                        placeholder="—"
                                        value={form.data.score}
                                        onChange={(event) => form.setData('score', event.target.value)}
                                    />
                                </Field>

                                <div className="flex items-end">
                                    <button type="submit" className="btn btn-primary h-[42px]" disabled={form.processing}>
                                        {form.processing ? (
                                            <Loader2 className="size-4 animate-spin" />
                                        ) : editing ? (
                                            <Pencil className="size-4" />
                                        ) : (
                                            <Plus className="size-4" />
                                        )}
                                        {editing ? 'Simpan' : 'Tambah'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </section>

                    <section className="surface overflow-hidden">
                        <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
                            <div>
                                <h2 className="section-title">Tugas terkait</h2>
                                <p className="mt-0.5 text-[11.5px] text-ink-400">{openTasks.length} tugas terbuka</p>
                            </div>
                            <Link href="/tugas/baru" className="text-[12px] font-semibold text-brand hover:underline">
                                Tambah tugas
                            </Link>
                        </div>

                        {tasks.length === 0 ? (
                            <EmptyState
                                icon={<ListChecks className="size-5" />}
                                title="Belum ada tugas"
                                description="Tugas yang dibuat untuk mata kuliah ini akan muncul di sini."
                            />
                        ) : (
                            tasks.map((task) => <TaskRow key={task.id} task={task} showCourse={false} compact />)
                        )}
                    </section>
                </div>

                <div className="min-w-0 space-y-4">
                    <section className="surface p-5">
                        <p className="section-title text-[16px]">Ringkasan</p>

                        <dl className="mt-4 space-y-3 text-[12.5px]">
                            <div className="flex justify-between gap-3">
                                <dt className="text-ink-400">Kode</dt>
                                <dd className="font-semibold text-ink-900">{course.code ?? '—'}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-ink-400">SKS</dt>
                                <dd className="font-semibold text-ink-900">{course.credits}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-ink-400">Predikat</dt>
                                <dd className="font-semibold text-ink-900">{computation.predicate ?? '—'}</dd>
                            </div>
                            <div className="flex justify-between gap-3">
                                <dt className="text-ink-400">Sisa bobot</dt>
                                <dd className="font-semibold text-ink-900">{computation.remaining_weight}%</dd>
                            </div>
                        </dl>

                        {course.note && (
                            <p className="mt-4 border-t border-line-soft pt-3 text-[12px] leading-relaxed text-ink-500">
                                {course.note}
                            </p>
                        )}
                    </section>

                    <section className="surface overflow-hidden">
                        <div className="flex items-center justify-between border-b border-line-soft px-5 py-3.5">
                            <div className="flex items-center gap-2">
                                <FolderClosed className="size-4 text-ink-400" />
                                <p className="text-[13px] font-semibold text-ink-900">Materi</p>
                            </div>
                            <Link href="/materi/unggah" className="text-[11.5px] font-semibold text-brand hover:underline">
                                Unggah
                            </Link>
                        </div>

                        {documents.length === 0 ? (
                            <p className="px-5 py-5 text-[12px] text-ink-400">Belum ada materi untuk mata kuliah ini.</p>
                        ) : (
                            <div className="divide-y divide-line-soft">
                                {documents.map((document) => (
                                    <Link
                                        key={document.id}
                                        href={`/materi/${document.id}`}
                                        className="flex items-center gap-2 px-5 py-3 hover:bg-paper/60"
                                    >
                                        <BookOpenText className="size-3.5 shrink-0 text-ink-400" />
                                        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink-800">
                                            {document.title}
                                        </span>
                                        <span className="text-[10.5px] text-ink-400">{document.size}</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="surface overflow-hidden">
                        <div className="flex items-center justify-between border-b border-line-soft px-5 py-3.5">
                            <div className="flex items-center gap-2">
                                <ClipboardCheck className="size-4 text-ink-400" />
                                <p className="text-[13px] font-semibold text-ink-900">Kuis</p>
                            </div>
                            <Link href="/kuis/baru" className="text-[11.5px] font-semibold text-brand hover:underline">
                                Buat
                            </Link>
                        </div>

                        {quizzes.length === 0 ? (
                            <p className="px-5 py-5 text-[12px] text-ink-400">Belum ada kuis untuk mata kuliah ini.</p>
                        ) : (
                            <div className="divide-y divide-line-soft">
                                {quizzes.map((quiz) => (
                                    <Link
                                        key={quiz.id}
                                        href={`/kuis/${quiz.id}`}
                                        className="flex items-center gap-2 px-5 py-3 hover:bg-paper/60"
                                    >
                                        <span className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-ink-800">
                                            {quiz.title}
                                        </span>
                                        <span className="text-[10.5px] text-brand">Buka</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AppShell>
    );
}
