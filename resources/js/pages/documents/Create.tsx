import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, FileUp, Loader2, Upload } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import Field from '../../components/Field';
import PageHeader from '../../components/PageHeader';

interface CreateProps {
    courses: { id: number; name: string }[];
}

export default function DocumentsCreate({ courses }: CreateProps) {
    const input = useRef<HTMLInputElement>(null);
    const [fileName, setFileName] = useState<string | null>(null);

    const form = useForm<{
        title: string;
        description: string;
        course_id: string;
        file: File | null;
    }>({
        title: '',
        description: '',
        course_id: '',
        file: null,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/materi', { forceFormData: true });
    };

    return (
        <AppShell title="Unggah materi" breadcrumb="Koleksi materi / Unggah">
            <PageHeader
                eyebrow="Tambah ke perpustakaan"
                title="Unggah materi"
                description="Maksimal 10 MB per berkas. Format yang didukung: PDF, dokumen, presentasi, spreadsheet, gambar, dan teks."
                actions={
                    <Link href="/materi" className="btn btn-secondary btn-sm">
                        <ArrowLeft className="size-3.5" />
                        Kembali
                    </Link>
                }
            />

            <form onSubmit={submit} className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
                <div className="surface p-5 sm:p-6">
                    <Field label="Judul materi" name="title" error={form.errors.title}>
                        <input
                            id="title"
                            className="field"
                            autoFocus
                            placeholder="Contoh: Slide Normalisasi Basis Data"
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
                                    </option>
                                ))}
                            </select>
                        </Field>

                        <Field label="Berkas" name="file" error={form.errors.file}>
                            <input
                                ref={input}
                                id="file"
                                type="file"
                                className="sr-only"
                                accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.png,.jpg,.jpeg,.webp"
                                onChange={(event) => {
                                    const file = event.target.files?.[0] ?? null;
                                    form.setData('file', file);
                                    setFileName(file?.name ?? null);
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => input.current?.click()}
                                className="flex w-full items-center gap-2 rounded-xl border border-dashed border-line px-3.5 py-2.5 text-left text-[12.5px] text-ink-500 transition-colors hover:border-brand/50 hover:bg-brand-50/40"
                            >
                                <FileUp className="size-4 shrink-0 text-ink-400" />
                                <span className="truncate">{fileName ?? 'Pilih berkas…'}</span>
                            </button>
                        </Field>
                    </div>

                    <Field
                        label="Deskripsi"
                        name="description"
                        error={form.errors.description}
                        hint="Ringkas isi materi agar mudah dicari sebelum ujian."
                        className="mt-4"
                    >
                        <textarea
                            id="description"
                            rows={5}
                            className="field resize-y"
                            placeholder="Bab yang dibahas, sumber, atau catatan tambahan…"
                            value={form.data.description}
                            onChange={(event) => form.setData('description', event.target.value)}
                        />
                    </Field>
                </div>

                <div className="space-y-4">
                    <div className="surface p-5">
                        <div className="flex items-center gap-2">
                            <Upload className="size-4 text-ink-400" />
                            <p className="section-title text-[16px]">Sebelum mengunggah</p>
                        </div>
                        <ul className="mt-3 space-y-2 text-[11.5px] leading-relaxed text-ink-500">
                            <li>Berkas disimpan privat dan hanya bisa diunduh dari akunmu.</li>
                            <li>Nama berkas asli tetap dipertahankan saat diunduh.</li>
                            <li>Gunakan judul yang spesifik agar pencarian cepat.</li>
                        </ul>
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={form.processing}>
                        {form.processing ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
                        Unggah materi
                    </button>
                </div>
            </form>
        </AppShell>
    );
}
