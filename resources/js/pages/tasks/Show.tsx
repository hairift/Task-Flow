import { Link, router } from '@inertiajs/react';
import { ArrowLeft, BookOpenText, CalendarClock, CheckCircle2, CircleDashed, Loader2, Pencil, Trash2 } from 'lucide-react';
import { useState } from 'react';

import AppShell from '../../components/AppShell';
import ConfirmDelete from '../../components/ConfirmDelete';
import PageHeader from '../../components/PageHeader';
import { formatDate, PRIORITY_TONE, STATUS_TONE } from '../../lib/format';
import type { TaskItem } from '../../types';

interface TaskShowProps {
    task: TaskItem;
    course: { id: number; name: string; code: string | null; credits: number } | null;
}

export default function TaskShow({ task, course }: TaskShowProps) {
    const [busy, setBusy] = useState<string | null>(null);

    const change = (status: 'todo' | 'doing' | 'done') => {
        setBusy(status);
        router.patch(`/tugas/${task.id}/status`, { status }, { preserveScroll: true, onFinish: () => setBusy(null) });
    };

    const late = task.daysLeft !== null && task.daysLeft < 0 && task.status !== 'done';

    return (
        <AppShell title={task.title} breadcrumb="Tugas / Rincian">
            <PageHeader
                eyebrow={task.courseName ?? 'Tanpa mata kuliah'}
                title={task.title}
                description={task.dueLabel ? `Tenggat ${task.dueLabel.toLowerCase()}.` : 'Belum ada tenggat yang ditetapkan.'}
                actions={
                    <>
                        <Link href="/tugas" className="btn btn-secondary btn-sm">
                            <ArrowLeft className="size-3.5" />
                            Daftar tugas
                        </Link>
                        <Link href={`/tugas/${task.id}/ubah`} className="btn btn-primary btn-sm">
                            <Pencil className="size-3.5" />
                            Ubah
                        </Link>
                    </>
                }
            />

            <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
                <div className="space-y-4">
                    <section className="surface p-5 sm:p-6">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className={`badge ${PRIORITY_TONE[task.priority] ?? 'badge-neutral'}`}>
                                {task.priorityLabel}
                            </span>
                            <span className={`badge ${STATUS_TONE[task.status]}`}>{task.statusLabel}</span>
                            {late && <span className="badge badge-danger">Terlambat</span>}
                        </div>

                        <div className="mt-5">
                            <p className="eyebrow">Catatan</p>
                            {task.notes ? (
                                <p className="mt-2 whitespace-pre-line text-[13.5px] leading-relaxed text-ink-700">
                                    {task.notes}
                                </p>
                            ) : (
                                <p className="mt-2 text-[13px] text-ink-400">Belum ada catatan untuk tugas ini.</p>
                            )}
                        </div>
                    </section>

                    <section className="surface p-5 sm:p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="section-title">Progres</h2>
                                <p className="mt-0.5 text-[11.5px] text-ink-400">Diperbarui dari formulir tugas</p>
                            </div>
                            <span className="tnum font-display text-[26px] leading-none">{task.progress}%</span>
                        </div>

                        <div className="track mt-4 h-2">
                            <div className="track-bar h-2" style={{ width: `${task.progress}%` }} />
                        </div>

                        <div className="mt-5 flex flex-wrap gap-2">
                            <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => change('todo')}
                                disabled={busy !== null}
                            >
                                {busy === 'todo' ? <Loader2 className="size-3.5 animate-spin" /> : <CircleDashed className="size-3.5" />}
                                Belum mulai
                            </button>
                            <button
                                type="button"
                                className="btn btn-secondary btn-sm"
                                onClick={() => change('doing')}
                                disabled={busy !== null}
                            >
                                {busy === 'doing' ? <Loader2 className="size-3.5 animate-spin" /> : <Loader2 className="size-3.5" />}
                                Dikerjakan
                            </button>
                            <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => change('done')}
                                disabled={busy !== null || task.status === 'done'}
                            >
                                {busy === 'done' ? <Loader2 className="size-3.5 animate-spin" /> : <CheckCircle2 className="size-3.5" />}
                                Tandai selesai
                            </button>
                        </div>
                    </section>
                </div>

                <div className="space-y-4">
                    <section className="surface p-5">
                        <p className="section-title text-[16px]">Detail</p>

                        <dl className="mt-4 space-y-3 text-[12.5px]">
                            <div className="flex items-start justify-between gap-3">
                                <dt className="text-ink-400">Tenggat</dt>
                                <dd className="text-right font-semibold text-ink-900">
                                    {task.dueDate ? formatDate(task.dueDate) : '—'}
                                </dd>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                                <dt className="text-ink-400">Mata kuliah</dt>
                                <dd className="text-right font-semibold text-ink-900">{task.courseName ?? '—'}</dd>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                                <dt className="text-ink-400">Dibuat</dt>
                                <dd className="text-right font-semibold text-ink-900">{formatDate(task.createdAt)}</dd>
                            </div>
                            <div className="flex items-start justify-between gap-3">
                                <dt className="text-ink-400">Selesai</dt>
                                <dd className="text-right font-semibold text-ink-900">
                                    {task.completedAt ? formatDate(task.completedAt) : '—'}
                                </dd>
                            </div>
                        </dl>
                    </section>

                    {course && (
                        <section className="surface p-5">
                            <div className="flex items-center gap-2">
                                <BookOpenText className="size-4 text-ink-400" />
                                <p className="section-title text-[16px]">Mata kuliah</p>
                            </div>
                            <Link href={`/mata-kuliah/${course.id}`} className="mt-3 block group">
                                <p className="text-[13px] font-semibold text-ink-900 group-hover:text-brand">{course.name}</p>
                                <p className="mt-0.5 text-[11.5px] text-ink-400">
                                    {course.code ?? 'Tanpa kode'} · {course.credits} SKS
                                </p>
                            </Link>
                        </section>
                    )}

                    <section className="surface flex items-center gap-2 p-4 text-[11.5px] text-ink-400">
                        <CalendarClock className="size-3.5" />
                        Tenggat dihitung dari tanggal hari ini.
                    </section>

                    <div className="flex justify-end">
                        <ConfirmDelete
                            url={`/tugas/${task.id}`}
                            title="Hapus tugas ini?"
                            message="Tugas akan hilang dari daftar dan dasbor. Tindakan ini tidak bisa dibatalkan."
                            trigger={
                                <>
                                    <Trash2 className="size-3.5" />
                                    Hapus tugas
                                </>
                            }
                        />
                    </div>
                </div>
            </div>
        </AppShell>
    );
}
