import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import Field from '../../components/Field';
import PageHeader from '../../components/PageHeader';

interface CourseFormProps {
    course: {
        id: number;
        name: string;
        code: string | null;
        credits: number;
        lecturer: string | null;
        room: string | null;
        semester: number;
        note: string | null;
    } | null;
    defaults: { semester: number; credits: number };
}

export default function CourseForm({ course, defaults }: CourseFormProps) {
    const editing = Boolean(course);

    const form = useForm({
        name: course?.name ?? '',
        code: course?.code ?? '',
        credits: String(course?.credits ?? defaults.credits),
        lecturer: course?.lecturer ?? '',
        room: course?.room ?? '',
        semester: String(course?.semester ?? defaults.semester),
        note: course?.note ?? '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (course) {
            form.put(`/mata-kuliah/${course.id}`);
        } else {
            form.post('/mata-kuliah');
        }
    };

    return (
        <AppShell title={editing ? 'Ubah mata kuliah' : 'Mata kuliah baru'} breadcrumb="Mata kuliah / Formulir">
            <PageHeader
                eyebrow={editing ? 'Perbarui data' : 'Tambah semester'}
                title={editing ? 'Ubah mata kuliah' : 'Mata kuliah baru'}
                description="Data ini dipakai untuk menghitung IP, mengelompokkan tugas, dan menyimpan materi."
                actions={
                    <Link href="/mata-kuliah" className="btn btn-secondary btn-sm">
                        <ArrowLeft className="size-3.5" />
                        Kembali
                    </Link>
                }
            />

            <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
                <div className="surface p-5 sm:p-6">
                    <Field label="Nama mata kuliah" name="name" error={form.errors.name}>
                        <input
                            id="name"
                            className="field"
                            autoFocus
                            placeholder="Contoh: Pemrograman Web Lanjut"
                            value={form.data.name}
                            onChange={(event) => form.setData('name', event.target.value)}
                        />
                    </Field>

                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <Field label="Kode" name="code" error={form.errors.code} hint="Opsional, misalnya IF3221.">
                            <input
                                id="code"
                                className="field"
                                placeholder="IF3221"
                                value={form.data.code}
                                onChange={(event) => form.setData('code', event.target.value)}
                            />
                        </Field>

                        <Field label="Bobot SKS" name="credits" error={form.errors.credits}>
                            <select
                                id="credits"
                                className="field"
                                value={form.data.credits}
                                onChange={(event) => form.setData('credits', event.target.value)}
                            >
                                {[1, 2, 3, 4, 5, 6, 8].map((credit) => (
                                    <option key={credit} value={credit}>
                                        {credit} SKS
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Dosen" name="lecturer" error={form.errors.lecturer}>
                            <input
                                id="lecturer"
                                className="field"
                                placeholder="Nama dosen pengampu"
                                value={form.data.lecturer}
                                onChange={(event) => form.setData('lecturer', event.target.value)}
                            />
                        </Field>

                        <Field label="Ruang / kelas" name="room" error={form.errors.room}>
                            <input
                                id="room"
                                className="field"
                                placeholder="Lab 3"
                                value={form.data.room}
                                onChange={(event) => form.setData('room', event.target.value)}
                            />
                        </Field>
                    </div>

                    <Field label="Catatan" name="note" error={form.errors.note} className="mt-4">
                        <textarea
                            id="note"
                            rows={4}
                            className="field resize-y"
                            placeholder="Aturan penilaian, jadwal konsultasi, atau hal penting lain…"
                            value={form.data.note}
                            onChange={(event) => form.setData('note', event.target.value)}
                        />
                    </Field>
                </div>

                <div className="space-y-4">
                    <div className="surface p-5">
                        <Field label="Semester" name="semester" error={form.errors.semester}>
                            <select
                                id="semester"
                                className="field"
                                value={form.data.semester}
                                onChange={(event) => form.setData('semester', event.target.value)}
                            >
                                {Array.from({ length: 14 }, (_, index) => index + 1).map((semester) => (
                                    <option key={semester} value={semester}>
                                        Semester {semester}
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <p className="mt-3 text-[11.5px] leading-relaxed text-ink-400">
                            Setelah tersimpan, tambahkan komponen nilai seperti tugas, UTS, dan UAS beserta bobotnya.
                        </p>
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={form.processing}>
                        {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                        {editing ? 'Simpan perubahan' : 'Simpan mata kuliah'}
                    </button>
                </div>
            </form>
        </AppShell>
    );
}
