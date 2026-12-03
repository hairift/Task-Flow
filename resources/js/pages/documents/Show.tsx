import { Link } from '@inertiajs/react';
import { ArrowLeft, BookOpenText, CalendarDays, Download, FileText, HardDrive, Trash2 } from 'lucide-react';

import AppShell from '../../components/AppShell';
import ConfirmDelete from '../../components/ConfirmDelete';
import PageHeader from '../../components/PageHeader';

interface ShowProps {
    document: {
        id: number;
        title: string;
        description: string | null;
        kind: string;
        size: string;
        originalName: string;
        mime: string | null;
        createdAt: string;
        createdLabel: string;
    };
    course: { id: number; name: string; code: string | null } | null;
}

export default function DocumentsShow({ document, course }: ShowProps) {
    return (
        <AppShell title={document.title} breadcrumb="Koleksi materi / Detail">
            <PageHeader
                eyebrow={course?.name ?? 'Tanpa mata kuliah'}
                title={document.title}
                description={document.description ?? 'Tidak ada deskripsi untuk materi ini.'}
                actions={
                    <>
                        <Link href="/materi" className="btn btn-secondary btn-sm">
                            <ArrowLeft className="size-3.5" />
                            Koleksi
                        </Link>
                        <a href={`/materi/${document.id}/unduh`} className="btn btn-primary btn-sm">
                            <Download className="size-3.5" />
                            Unduh
                        </a>
                    </>
                }
            />

            <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
                <section className="surface p-6">
                    <div className="flex items-start gap-4">
                        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-line bg-paper text-ink-500">
                            <FileText className="size-5" />
                        </span>
                        <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-ink-900">{document.originalName}</p>
                            <p className="mt-1 text-[11.5px] text-ink-400">
                                {document.kind.toUpperCase()} · {document.size}
                                {document.mime ? ` · ${document.mime}` : ''}
                            </p>
                        </div>
                    </div>

                    <p className="mt-6 text-[13px] leading-relaxed text-ink-600">
                        Berkas ini tersimpan pada penyimpanan privat aplikasi. Unduhan diproses lewat handler
                        terautentikasi, sehingga tautan tidak bisa dibagikan ke pengguna lain.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-2">
                        <a href={`/materi/${document.id}/unduh`} className="btn btn-primary">
                            <Download className="size-4" />
                            Unduh berkas
                        </a>
                        <ConfirmDelete
                            url={`/materi/${document.id}`}
                            title="Hapus materi ini?"
                            message="Berkas akan dihapus dari penyimpanan dan tidak bisa dipulihkan."
                            trigger={
                                <>
                                    <Trash2 className="size-3.5" />
                                    Hapus materi
                                </>
                            }
                        />
                    </div>
                </section>

                <div className="space-y-4">
                    <section className="surface p-5">
                        <p className="section-title text-[16px]">Metadata</p>
                        <dl className="mt-4 space-y-3 text-[12.5px]">
                            <div className="flex items-start justify-between gap-3">
                                <dt className="inline-flex items-center gap-1.5 text-ink-400">
                                    <CalendarDays className="size-3.5" /> Diunggah
                                </dt>
                                <dd className="text-right font-semibold text-ink-900">{document.createdLabel}</dd>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                                <dt className="inline-flex items-center gap-1.5 text-ink-400">
                                    <HardDrive className="size-3.5" /> Ukuran
                                </dt>
                                <dd className="text-right font-semibold text-ink-900">{document.size}</dd>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                                <dt className="inline-flex items-center gap-1.5 text-ink-400">
                                    <BookOpenText className="size-3.5" /> Mata kuliah
                                </dt>
                                <dd className="text-right font-semibold text-ink-900">{course?.name ?? '—'}</dd>
                            </div>
                        </dl>
                    </section>

                    {course && (
                        <Link href={`/mata-kuliah/${course.id}`} className="surface block p-5 hover:border-ink-400/40">
                            <p className="eyebrow">Mata kuliah</p>
                            <p className="mt-1.5 text-[13px] font-semibold text-ink-900">{course.name}</p>
                            <p className="mt-0.5 text-[11.5px] text-ink-400">{course.code ?? 'Tanpa kode'}</p>
                        </Link>
                    )}
                </div>
            </div>
        </AppShell>
    );
}
