import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import Field from '../../components/Field';
import PageHeader from '../../components/PageHeader';
import type { TaskItem } from '../../types';

interface TaskFormProps {
    task: TaskItem | null;
    courses: { id: number; name: string; code: string | null }[];
    defaults: { courseId: number | null };
}

export default function TaskForm({ task, courses, defaults }: TaskFormProps) {
    const editing = Boolean(task);

    const form = useForm({
        title: task?.title ?? '',
        notes: task?.notes ?? '',
        due_date: task?.dueDate ?? '',
        priority: task?.priority ?? 'normal',
        status: task?.status ?? 'todo',
        progress: String(task?.progress ?? 0),
        course_id: String(task?.courseId ?? defaults.courseId ?? ''),
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (task) {
            form.put(`/tugas/${task.id}`);
        } else {
            form.post('/tugas');
        }
    };

    return (
        <AppShell title={editing ? 'Ubah tugas' : 'Tugas baru'} breadcrumb="Tugas / Formulir">
            <PageHeader
                eyebrow={editing ? 'Perbarui rencana' : 'Rencanakan pekerjaan'}
                title={editing ? 'Ubah tugas' : 'Tugas baru'}
                description={
                    editing
                        ? 'Perubahan langsung memengaruhi daftar dan perhitungan progres di dasbor.'
                        : 'Tulis satu tugas dengan jelas, lalu tentukan kapan harus selesai.'
                }
                actions={
                    <Link href="/tugas" className="btn btn-secondary btn-sm">
                        <ArrowLeft className="size-3.5" />
                        Kembali
                    </Link>
                }
            />

            <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
                <div className="surface p-5 sm:p-6">
                    <Field label="Judul tugas" name="title" error={form.errors.title}>
                        <input
                            id="title"
                            className="field"
                            autoFocus
                            placeholder="Contoh: Menyusun laporan praktikum jaringan"
                            value={form.data.title}
                            onChange={(event) => form.setData('title', event.target.value)}
                        />
                    </Field>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <Field label="Mata kuliah" name="course_id" error={form.errors.course_id}>
                            <select
                                id="course_id"
                                className="field"
                                value={form.data.course_id}
                                onChange={(event) => form.setData('course_id', event.target.value)}
                            >
                                <option value="">Tanpa mata kuliah</option>
                                {courses.map((course) => (
                                    <option key={course.id} value={course.id}>
                                        {course.name}
                                        {course.code ? ` · ${course.code}` : ''}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Tenggat" name="due_date" error={form.errors.due_date}>
                            <input
                                id="due_date"
                                type="date"
                                className="field"
                                value={form.data.due_date}
                                onChange={(event) => form.setData('due_date', event.target.value)}
                            />
                        </Field>
                    </div>

                    <Field
                        label="Catatan"
                        name="notes"
                        error={form.errors.notes}
                        hint="Detail kecil yang sering terlupa: bab yang dibaca, format file, atau nama dosen."
                        className="mt-4"
                    >
                        <textarea
                            id="notes"
                            rows={7}
                            className="field resize-y"
                            placeholder="Tulis rincian pekerjaan di sini…"
                            value={form.data.notes}
                            onChange={(event) => form.setData('notes', event.target.value)}
                        />
                    </Field>
                </div>

                <div className="space-y-4">
                    <div className="surface p-5">
                        <p className="section-title text-[16px]">Prioritas</p>
                        <div className="mt-3 space-y-2">
                            {([
                                { value: 'urgent', label: 'Mendesak', hint: 'Harus selesai hari ini' },
                                { value: 'high', label: 'Tinggi', hint: 'Mendesak minggu ini' },
                                { value: 'normal', label: 'Normal', hint: 'Sesuai jadwal' },
                                { value: 'low', label: 'Rendah', hint: 'Bisa ditunda' },
                            ] as const).map((option) => (
                                <label
                                    key={option.value}
                                    className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition-colors ${
                                        form.data.priority === option.value
                                            ? 'border-brand bg-brand-50/60'
                                            : 'border-line hover:border-ink-400/40'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="priority"
                                        className="mt-0.5 size-3.5 text-brand focus:ring-brand/30"
                                        checked={form.data.priority === option.value}
                                        onChange={() => form.setData('priority', option.value)}
                                    />
                                    <span>
                                        <span className="block text-[12.5px] font-semibold text-ink-900">
                                            {option.label}
                                        </span>
                                        <span className="block text-[11px] text-ink-400">{option.hint}</span>
                                    </span>
                                </label>
                            ))}
                        </div>
                        {form.errors.priority && <p className="field-error">{form.errors.priority}</p>}
                    </div>

                    <div className="surface p-5">
                        <p className="section-title text-[16px]">Status & progres</p>

                        <Field label="Status" name="status" error={form.errors.status} className="mt-3">
                            <select
                                id="status"
                                className="field"
                                value={form.data.status}
                                onChange={(event) =>
                                    form.setData('status', event.target.value as 'todo' | 'doing' | 'done')
                                }
                            >
                                <option value="todo">Belum mulai</option>
                                <option value="doing">Dikerjakan</option>
                                <option value="done">Selesai</option>
                            </select>
                        </Field>

                        <Field
                            label={`Progres · ${form.data.progress}%`}
                            name="progress"
                            error={form.errors.progress}
                            className="mt-4"
                        >
                            <input
                                id="progress"
                                type="range"
                                min={0}
                                max={100}
                                step={5}
                                className="mt-1 w-full accent-[#0b63f6]"
                                value={form.data.progress}
                                onChange={(event) => form.setData('progress', event.target.value)}
                            />
                        </Field>

                        <div className="track mt-2">
                            <div className="track-bar" style={{ width: `${form.data.progress}%` }} />
                        </div>
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={form.processing}>
                        {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                        {editing ? 'Simpan perubahan' : 'Simpan tugas'}
                    </button>
                </div>
            </form>
        </AppShell>
    );
}
