import { Link, router } from '@inertiajs/react';
import {
    Download,
    Eye,
    File,
    FileImage,
    FileSpreadsheet,
    FileText,
    FolderClosed,
    Presentation,
    Search,
    Upload,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';

interface DocumentCard {
    id: number;
    title: string;
    description: string | null;
    kind: string;
    size: string;
    originalName: string;
    previewable: boolean;
    courseId: number | null;
    courseName: string | null;
    createdAt: string;
    createdLabel: string;
}

interface DocumentsIndexProps {
    documents: DocumentCard[];
    courses: { id: number; name: string }[];
    filters: { course: number | null; kind: string | null; q: string | null };
    stats: { count: number; totalSize: string; courseCount: number };
}

const icons: Record<string, typeof File> = {
    pdf: FileText,
    image: FileImage,
    sheet: FileSpreadsheet,
    slide: Presentation,
    document: FileText,
    file: File,
};

const kinds = [
    { value: '', label: 'Semua jenis' },
    { value: 'pdf', label: 'PDF' },
    { value: 'document', label: 'Dokumen' },
    { value: 'slide', label: 'Presentasi' },
    { value: 'sheet', label: 'Spreadsheet' },
    { value: 'image', label: 'Gambar' },
    { value: 'file', label: 'Lainnya' },
];

export default function DocumentsIndex({ documents, courses, filters, stats }: DocumentsIndexProps) {
    const [search, setSearch] = useState(filters.q ?? '');

    const apply = (overrides: Record<string, string | number | null>) => {
        const next: Record<string, string | number> = {
            ...(filters.course ? { course: filters.course } : {}),
            ...(filters.kind ? { kind: filters.kind } : {}),
            ...(filters.q ? { q: filters.q } : {}),
        };

        for (const [key, value] of Object.entries(overrides)) {
            if (value === null || value === '') {
                delete next[key];
            } else {
                next[key] = value;
            }
        }

        router.get('/materi', next, { preserveState: true, preserveScroll: true, replace: true });
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();
        apply({ q: search.trim() });
    };

    return (
        <AppShell title="Koleksi materi" breadcrumb="Koleksi materi">
            <PageHeader
                eyebrow="Perpustakaan"
                title="Koleksi materi"
                description={`${stats.count} berkas · ${stats.totalSize} terpakai. Semua materi tersimpan privat dan hanya bisa diunduh oleh akunmu.`}
                actions={
                    <Link href="/materi/unggah" className="btn btn-primary btn-sm">
                        <Upload className="size-3.5" />
                        Unggah materi
                    </Link>
                }
            />

            <div className="surface mb-4 flex flex-wrap items-center gap-2 px-4 py-3">
                <form onSubmit={submit} className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-400" />
                    <input
                        className="field h-9 py-0 pl-8 text-[12.5px]"
                        placeholder="Cari judul atau nama berkas…"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                    />
                </form>

                <select
                    className="field h-9 w-auto py-0 pr-8 pl-2.5 text-[12px]"
                    value={filters.course ?? ''}
                    onChange={(event) => apply({ course: event.target.value || null })}
                >
                    <option value="">Semua mata kuliah</option>
                    {courses.map((course) => (
                        <option key={course.id} value={course.id}>
                            {course.name}
                        </option>
                    ))}
                </select>

                <select
                    className="field h-9 w-auto py-0 pr-8 pl-2.5 text-[12px]"
                    value={filters.kind ?? ''}
                    onChange={(event) => apply({ kind: event.target.value || null })}
                >
                    {kinds.map((kind) => (
                        <option key={kind.value} value={kind.value}>
                            {kind.label}
                        </option>
                    ))}
                </select>
            </div>

            {documents.length === 0 ? (
                <div className="surface">
                    <EmptyState
                        icon={<FolderClosed className="size-5" />}
                        title="Belum ada materi"
                        description="Unggah slide, PDF, atau catatan kuliah. Berkas akan dikelompokkan per mata kuliah."
                        action={
                            <Link href="/materi/unggah" className="btn btn-primary btn-sm">
                                <Upload className="size-3.5" />
                                Unggah materi pertama
                            </Link>
                        }
                    />
                </div>
            ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {documents.map((document) => {
                        const Icon = icons[document.kind] ?? File;

                        return (
                            <div key={document.id} className="surface flex flex-col p-4">
                                <div className="flex items-start gap-3">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-paper text-ink-500">
                                        <Icon className="size-4" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={`/materi/${document.id}`}
                                            className="line-clamp-2 text-[13px] font-semibold text-ink-900 hover:text-brand"
                                        >
                                            {document.title}
                                        </Link>
                                        <p className="mt-0.5 truncate text-[11px] text-ink-400">
                                            {document.courseName ?? 'Tanpa mata kuliah'}
                                        </p>
                                    </div>
                                </div>

                                {document.description && (
                                    <p className="mt-2.5 line-clamp-2 text-[11.5px] leading-relaxed text-ink-500">
                                        {document.description}
                                    </p>
                                )}

                                <div className="mt-3 flex items-center gap-2 border-t border-line-soft pt-2.5 text-[10.5px] text-ink-400">
                                    <span className="uppercase">{document.kind}</span>
                                    <span>·</span>
                                    <span>{document.size}</span>
                                    <span className="ml-auto">{document.createdLabel}</span>
                                </div>

                                <div className="mt-2.5 flex items-center gap-2">
                                    <Link href={`/materi/${document.id}`} className="btn btn-secondary btn-sm flex-1 justify-center">
                                        Detail
                                    </Link>
                                    {document.previewable && (
                                        <a
                                            href={`/materi/${document.id}/lihat`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-ghost btn-sm"
                                            title="Pratinjau berkas"
                                            aria-label="Pratinjau berkas"
                                        >
                                            <Eye className="size-3.5" />
                                        </a>
                                    )}
                                    <a
                                        href={`/materi/${document.id}/unduh`}
                                        className="btn btn-ghost btn-sm"
                                        title="Unduh"
                                        aria-label="Unduh berkas"
                                    >
                                        <Download className="size-3.5" />
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </AppShell>
    );
}
