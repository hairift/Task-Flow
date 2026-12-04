import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowUpRight,
    CalendarClock,
    ClipboardCheck,
    FileText,
    FolderClosed,
    GraduationCap,
    ListChecks,
    Plus,
    Target,
} from 'lucide-react';

import AppShell from '../components/AppShell';
import EmptyState from '../components/EmptyState';
import PageHeader from '../components/PageHeader';
import { formatNumber, PRIORITY_TONE } from '../lib/format';
import { useShared } from '../lib/shared';

interface DashboardProps {
    today: { iso: string; label: string; short: string };
    stats: {
        openTasks: number;
        urgent: number;
        dueToday: number;
        overdue: number;
        doneTasks: number;
        completionRate: number;
        weekDone: number;
        gpa: number | null;
        gradedCredits: number;
        credits: number;
        courseCount: number;
        completeCourses: number;
        documentCount: number;
        quizCount: number;
        quizAverage: number | null;
        attemptCount: number;
        targetGpa: number | null;
    };
    upcoming: {
        id: number;
        title: string;
        courseName: string | null;
        dueLabel: string | null;
        daysLeft: number | null;
        priority: string;
        priorityLabel: string;
        status: string;
        progress: number;
    }[];
    activity: { label: string; count: number; isToday: boolean }[];
    documents: {
        id: number;
        title: string;
        kind: string;
        size: string;
        courseName: string | null;
        createdAt: string;
    }[];
}

function greeting(): string {
    const hour = new Date().getHours();

    if (hour < 11) return 'Selamat pagi';
    if (hour < 15) return 'Selamat siang';
    if (hour < 19) return 'Selamat sore';

    return 'Selamat malam';
}

export default function Dashboard({ today, stats, upcoming, activity, documents }: DashboardProps) {
    const { auth } = useShared();
    const user = auth.user;
    const maxActivity = Math.max(1, ...activity.map((day) => day.count));
    const ring = 213.6;

    const cards = [
        {
            label: 'Tugas terbuka',
            value: stats.openTasks,
            icon: ListChecks,
            hint: `${stats.urgent} mendesak`,
            tone: '',
        },
        {
            label: 'Jatuh tempo',
            value: stats.dueToday,
            icon: CalendarClock,
            hint: stats.overdue > 0 ? `${stats.overdue} terlambat` : 'Tidak ada yang terlambat',
            tone: stats.overdue > 0 ? 'text-danger font-semibold' : '',
        },
        {
            label: 'IP semester',
            value: stats.gpa !== null ? formatNumber(stats.gpa) : '—',
            icon: GraduationCap,
            hint: `${stats.completeCourses}/${stats.courseCount} nilai lengkap`,
            tone: '',
        },
        {
            label: 'Rata-rata kuis',
            value: stats.quizAverage !== null ? `${Math.round(stats.quizAverage)}%` : '—',
            icon: ClipboardCheck,
            hint: `${stats.attemptCount} percobaan selesai`,
            tone: '',
        },
    ];

    return (
        <AppShell title="Dasbor" breadcrumb="Dasbor">
            <PageHeader
                eyebrow={today.label}
                title={`${greeting()}, ${user?.firstName ?? 'kamu'}.`}
                description={`${stats.openTasks} tugas terbuka, ${stats.dueToday} di antaranya jatuh tempo hari ini.`}
                actions={
                    <Link href="/tugas" className="btn btn-secondary btn-sm">
                        Semua tugas
                        <ArrowRight className="size-3.5" />
                    </Link>
                }
            />

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {cards.map((card) => (
                    <div key={card.label} className="surface p-4 sm:p-5">
                        <div className="flex items-start justify-between">
                            <p className="eyebrow">{card.label}</p>
                            <card.icon className="size-4 text-ink-400" />
                        </div>
                        <p className="tnum mt-3 font-display text-[30px] leading-none sm:text-[32px]">{card.value}</p>
                        <p className={`mt-2 text-[11.5px] ${card.tone || 'text-ink-500'}`}>{card.hint}</p>
                    </div>
                ))}
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <section className="surface overflow-hidden lg:col-span-2">
                    <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
                        <div>
                            <h2 className="section-title">Fokus terdekat</h2>
                            <p className="mt-0.5 text-[11.5px] text-ink-400">Diurutkan dari tenggat paling dekat</p>
                        </div>
                        <Link href="/tugas?filter=open" className="text-[12px] font-semibold text-brand hover:underline">
                            Lihat semua
                        </Link>
                    </div>

                    {upcoming.length === 0 ? (
                        <EmptyState
                            icon={<ListChecks className="size-5" />}
                            title="Tidak ada tenggat terdekat"
                            description="Semua tugas dengan tenggat sudah selesai. Waktu yang tepat untuk menyiapkan materi berikutnya."
                            action={
                                <Link href="/tugas/baru" className="btn btn-secondary btn-sm">
                                    <Plus className="size-3.5" />
                                    Tambah tugas
                                </Link>
                            }
                        />
                    ) : (
                        upcoming.map((task) => (
                            <Link
                                key={task.id}
                                href={`/tugas/${task.id}`}
                                className="flex items-start gap-3 border-b border-line-soft px-5 py-3.5 transition-colors last:border-b-0 hover:bg-paper/60"
                            >
                                <span className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-[5px] border border-ink-400/40" />
                                <div className="min-w-0 flex-1">
                                    <p className="line-clamp-2 text-[13px] font-semibold text-ink-900">{task.title}</p>
                                    <p className="mt-1 text-[11px] leading-relaxed text-ink-400">
                                        {task.courseName ?? 'Tanpa mata kuliah'}
                                        {task.dueLabel && (
                                            <span className={task.daysLeft !== null && task.daysLeft < 0 ? 'font-semibold text-danger' : ''}>
                                                {' '}
                                                · {task.dueLabel}
                                            </span>
                                        )}
                                    </p>
                                </div>
                                <span className={`badge ${PRIORITY_TONE[task.priority] ?? 'badge-neutral'}`}>
                                    {task.priorityLabel}
                                </span>
                            </Link>
                        ))
                    )}
                </section>

                <div className="space-y-4">
                    <section className="surface p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <h2 className="section-title">Progres semester</h2>
                                <p className="mt-0.5 text-[11.5px] text-ink-400">{stats.doneTasks} tugas selesai</p>
                            </div>
                            <div className="relative size-[62px]">
                                <svg viewBox="0 0 80 80" className="size-full -rotate-90">
                                    <circle cx="40" cy="40" r="34" fill="none" stroke="#EEF1F6" strokeWidth="7" />
                                    <circle
                                        cx="40"
                                        cy="40"
                                        r="34"
                                        fill="none"
                                        stroke="#0B63F6"
                                        strokeWidth="7"
                                        strokeLinecap="round"
                                        strokeDasharray={ring}
                                        strokeDashoffset={ring - (ring * stats.completionRate) / 100}
                                    />
                                </svg>
                                <span className="tnum absolute inset-0 flex items-center justify-center text-[11.5px] font-bold text-ink-900">
                                    {stats.completionRate}%
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 flex h-[76px] items-end gap-1.5">
                            {activity.map((day) => (
                                <div key={day.label} className="group flex flex-1 flex-col items-center gap-1.5">
                                    <div className="flex h-[58px] w-full items-end">
                                        <div
                                            className={`w-full rounded-[3px] transition-colors ${
                                                day.isToday ? 'bg-brand' : 'bg-brand/15 group-hover:bg-brand/40'
                                            }`}
                                            style={{ height: `${Math.max(6, Math.round((day.count / maxActivity) * 58))}px` }}
                                            title={`${day.count} tugas selesai`}
                                        />
                                    </div>
                                    <span
                                        className={`text-[9px] font-medium uppercase tracking-wide ${
                                            day.isToday ? 'text-ink-900' : 'text-ink-400'
                                        }`}
                                    >
                                        {day.label}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="surface p-5">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="eyebrow">Target semester {user?.semester}</p>
                                <p className="tnum mt-2 font-display text-[26px] leading-none">
                                    {stats.targetGpa !== null ? formatNumber(stats.targetGpa) : 'Belum diatur'}
                                </p>
                            </div>
                            <Link href="/nilai" className="btn-icon size-8" title="Buka kalkulator nilai">
                                <ArrowUpRight className="size-4" />
                            </Link>
                        </div>

                        {stats.gpa !== null ? (
                            <div className="mt-4">
                                <div className="track">
                                    <div className="track-bar" style={{ width: `${Math.min(100, (stats.gpa / 4) * 100)}%` }} />
                                </div>
                                <div className="mt-2 flex justify-between text-[10.5px] text-ink-400">
                                    <span>Proyeksi {formatNumber(stats.gpa)}</span>
                                    <span>{stats.gradedCredits} dari {stats.credits} SKS</span>
                                </div>
                            </div>
                        ) : (
                            <p className="mt-3 text-[11.5px] leading-relaxed text-ink-500">
                                Tambahkan komponen nilai pada mata kuliah untuk melihat proyeksi IP.
                            </p>
                        )}
                    </section>
                </div>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-3">
                <section className="surface p-5 lg:col-span-2">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="section-title">Materi terbaru</h2>
                            <p className="mt-0.5 text-[11.5px] text-ink-400">{stats.documentCount} berkas di koleksimu</p>
                        </div>
                        <Link href="/materi" className="text-[12px] font-semibold text-brand hover:underline">
                            Kelola materi
                        </Link>
                    </div>

                    <div className="mt-4 divide-y divide-line-soft">
                        {documents.length === 0 ? (
                            <p className="py-6 text-center text-[12.5px] text-ink-400">Belum ada materi yang diunggah.</p>
                        ) : (
                            documents.map((document) => (
                                <Link key={document.id} href={`/materi/${document.id}`} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-paper text-ink-500">
                                        <FileText className="size-4" />
                                    </span>
                                    <div className="min-w-0 flex-1">
                                        <p className="truncate text-[13px] font-semibold text-ink-900">{document.title}</p>
                                        <p className="mt-0.5 truncate text-[11px] text-ink-400">
                                            {document.courseName ?? 'Tanpa mata kuliah'} · {document.size}
                                        </p>
                                    </div>
                                    <ArrowRight className="size-4 shrink-0 text-ink-400" />
                                </Link>
                            ))
                        )}
                    </div>
                </section>

                <section className="surface flex flex-col justify-between p-5">
                    <div>
                        <div className="flex items-center justify-between">
                            <h2 className="section-title">Latihan kuis</h2>
                            <ClipboardCheck className="size-4 text-ink-400" />
                        </div>
                        <p className="mt-1 text-[11.5px] text-ink-400">{stats.quizCount} kuis tersimpan</p>

                        <div className="mt-5 flex items-end gap-2">
                            <span className="tnum font-display text-[34px] leading-none">
                                {stats.quizAverage !== null ? Math.round(stats.quizAverage) : '—'}
                            </span>
                            <span className="pb-1 text-[12px] text-ink-400">rata-rata</span>
                        </div>
                        <div className="track mt-3">
                            <div className="track-bar" style={{ width: `${stats.quizAverage ?? 0}%` }} />
                        </div>
                        <p className="mt-3 text-[11.5px] leading-relaxed text-ink-500">
                            {stats.attemptCount > 0
                                ? `Dari ${stats.attemptCount} percobaan yang sudah diselesaikan. Ulangi kuis tersulit untuk menaikkan rata-rata.`
                                : 'Belum ada percobaan. Mulai dari kuis yang paling dekat dengan ujian.'}
                        </p>
                    </div>

                    <Link href="/kuis" className="btn btn-secondary btn-sm mt-5 w-full">
                        Buka kuis
                        <ArrowRight className="size-3.5" />
                    </Link>
                </section>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-[11.5px] text-ink-400">
                <Target className="size-3.5" />
                <span>
                    IP dihitung dari komponen yang sudah dinilai. Lengkapi UAS untuk melihat angka final.
                </span>
                <Link href="/nilai" className="ml-auto inline-flex items-center gap-1 font-semibold text-brand hover:underline">
                    <FolderClosed className="size-3.5" />
                    Buka rincian nilai
                </Link>
            </div>
        </AppShell>
    );
}
