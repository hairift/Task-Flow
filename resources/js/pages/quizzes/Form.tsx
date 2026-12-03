import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import type { FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import Field from '../../components/Field';
import PageHeader from '../../components/PageHeader';

interface QuizFormProps {
    courses: { id: number; name: string }[];
    documents: { id: number; title: string }[];
}

export default function QuizForm({ courses, documents }: QuizFormProps) {
    const form = useForm({
        title: '',
        description: '',
        course_id: '',
        document_id: '',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/kuis');
    };

    return (
        <AppShell title="Kuis baru" breadcrumb="Kuis / Baru">
            <PageHeader
                eyebrow="Buat latihan"
                title="Kuis baru"
                description="Beri nama kuis, kaitkan dengan mata kuliah atau materi, lalu tambahkan soal satu per satu."
                actions={
                    <Link href="/kuis" className="btn btn-secondary btn-sm">
                        <ArrowLeft className="size-3.5" />
                        Kembali
                    </Link>
                }
            />

            <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
                <div className="surface p-5 sm:p-6">
                    <Field label="Judul kuis" name="title" error={form.errors.title}>
                        <input
                            id="title"
                            className="field"
                            autoFocus
                            placeholder="Contoh: Latihan Normalisasi dan Kunci"
                            value={form.data.title}
                            onChange={(event) => form.setData('title', event.target.value)}
                        />
                    </Field>

                    <Field label="Deskripsi" name="description" error={form.errors.description} className="mt-4">
                        <textarea
                            id="description"
                            rows={4}
                            className="field resize-y"
                            placeholder="Tujuan latihan ini, cakupan materi, atau catatan pribadi…"
                            value={form.data.description}
                            onChange={(event) => form.setData('description', event.target.value)}
                        />
                    </Field>
                </div>

                <div className="space-y-4">
                    <div className="surface p-5">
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
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field
                            label="Materi acuan"
                            name="document_id"
                            error={form.errors.document_id}
                            hint="Opsional, membantu mengingat sumber soal."
                            className="mt-4"
                        >
                            <select
                                id="document_id"
                                className="field"
                                value={form.data.document_id}
                                onChange={(event) => form.setData('document_id', event.target.value)}
                            >
                                <option value="">Tanpa materi</option>
                                {documents.map((document) => (
                                    <option key={document.id} value={document.id}>
                                        {document.title}
                                    </option>
                                ))}
                            </select>
                        </Field>
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={form.processing}>
                        {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                        Simpan dan tambah soal
                    </button>
                </div>
            </form>
        </AppShell>
    );
}
