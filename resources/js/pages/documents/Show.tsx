import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BookOpenText,
    CalendarDays,
    Download,
    ExternalLink,
    FileQuestion,
    FileText,
    HardDrive,
    ShieldCheck,
    Trash2,
} from 'lucide-react';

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
        previewable: boolean;
        createdAt: string;
        createdLabel: string;
    };
    course: { id: number; name: string; code: string | null } | null;
}

export default function DocumentsShow({ document, course }: ShowProps) {
    const previewUrl = `/materi/${document.id}/lihat`;
    const downloadUrl = `/materi/${document.id}/unduh`;
    const isImage = document.kind === 'image';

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
                        <a href={downloadUrl} className="btn btn-primary btn-sm">
                            <Download className="size-3.5" />
                            Unduh
                        </a>
                    </>
                }
            />

            <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
                <section className="surface overflow-hidden">
                    <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-paper text-ink-500">
                            <FileText className="size-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[12.5px] font-semibold text-ink-900">
                                {document.originalName}
                            </p>
                            <p className="mt-0.5 text-[10.5px] text-ink-400">
                                {document.kind.toUpperCase()} · {document.size}
                                {document.mime ? ` · ${document.mime}` : ''}
                            </p>
                        </div>
                        {document.previewable && (
                            <a
                                href={previewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-secondary btn-sm"
                            >
                                <ExternalLink className="size-3.5" />
                                <span className="hidden sm:inline">Tab baru</span>
                            </a>
                        )}
                    </div>

                    {document.previewable ? (
                        isImage ? (
                            <div className="flex max-h-[70vh] items-center justify-center overflow-auto bg-paper p-4">
                                <img
                                    src={previewUrl}
                                    alt={document.title}
                                    className="max-h-[62vh] w-auto max-w-full rounded-lg border border-line bg-surface object-contain"
                                />
                            </div>
                        ) : (
                            <>
                                <iframe
                                    src={previewUrl}
                                    title={`Pratinjau ${document.title}`}
                                    className="hidden h-[62vh] min-h-[380px] w-full border-0 bg-white md:block"
                                />
                                <div className="flex flex-col items-center gap-3 px-6 py-12 text-center md:hidden">
                                    <span className="flex size-12 items-center justify-center rounded-2xl border border-line bg-paper text-ink-400">
                                        <FileText className="size-5" />
                                    </span>
                                    <div>
                                        <p className="text-[13.5px] font-semibold text-ink-900">
                                            Pratinjau lebih nyaman di layar besar
                                        </p>
                                        <p className="mx-auto mt-1 max-w-xs text-[12px] leading-relaxed text-ink-500">
                                            Buka berkas di tab baru, atau unduh supaya bisa dibaca tanpa koneksi.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap justify-center gap-2">
                                        <a
                                            href={previewUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="btn btn-primary btn-sm"
                                        >
                                            <ExternalLink className="size-3.5" />
                                            Buka pratinjau
                                        </a>
                                        <a href={downloadUrl} className="btn btn-secondary btn-sm">
                                            <Download className="size-3.5" />
                                            Unduh
                                        </a>
                                    </div>
                                </div>
                            </>
                        )
                    ) : (
                        <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                            <span className="flex size-12 items-center justify-center rounded-2xl border border-line bg-paper text-ink-400">
                                <FileQuestion className="size-5" />
                            </span>
                            <div>
                                <p className="text-[13.5px] font-semibold text-ink-900">
                                    Pratinjau belum tersedia untuk jenis berkas ini
                                </p>
                                <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-ink-500">
                                    Berkas {document.kind === 'document' ? 'Word' : document.kind === 'slide' ? 'presentasi' : 'ini'} perlu
                                    dibuka dengan aplikasi perkantoran. Unduh berkasnya untuk melihat isinya.
                                </p>
                            </div>
                            <a href={downloadUrl} className="btn btn-primary btn-sm">
                                <Download className="size-3.5" />
                                Unduh berkas
                            </a>
                        </div>
                    )}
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
                            <div className="flex items-start justify-between gap-3">
                                <dt className="inline-flex items-center gap-1.5 text-ink-400">
                                    <ShieldCheck className="size-3.5" /> Akses
                                </dt>
                                <dd className="text-right font-semibold text-ink-900">Privat</dd>
                            </div>
                        </dl>

                        <div className="mt-4 flex flex-wrap gap-2 border-t border-line-soft pt-4">
                            <a href={downloadUrl} className="btn btn-secondary btn-sm">
                                <Download className="size-3.5" />
                                Unduh
                            </a>
                            <ConfirmDelete
                                url={`/materi/${document.id}`}
                                title="Hapus materi ini?"
                                message="Berkas akan dihapus dari penyimpanan dan tidak bisa dipulihkan."
                                trigger={
                                    <>
                                        <Trash2 className="size-3.5" />
                                        Hapus
                                    </>
                                }
                            />
                        </div>
                    </section>

                    {course && (
                        <Link href={`/mata-kuliah/${course.id}`} className="surface block p-5 hover:border-ink-400/40">
                            <p className="eyebrow">Mata kuliah</p>
                            <p className="mt-1.5 text-[13px] font-semibold text-ink-900">{course.name}</p>
                            <p className="mt-0.5 text-[11.5px] text-ink-400">{course.code ?? 'Tanpa kode'}</p>
                        </Link>
                    )}

                    <p className="px-1 text-[11px] leading-relaxed text-ink-400">
                        Pratinjau dan unduhan diproses lewat handler terautentikasi, jadi tautan berkas tidak bisa
                        dibuka oleh pengguna lain.
                    </p>
                </div>
            </div>
        </AppShell>
    );
}
