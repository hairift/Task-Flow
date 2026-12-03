import { Link, router } from '@inertiajs/react';
import { CalendarClock, ListChecks, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { useState, type FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import TaskRow from '../../components/TaskRow';
import type { TaskItem } from '../../types';

interface TasksIndexProps {
    tasks: TaskItem[];
    courses: { id: number; name: string }[];
    counts: { open: number; done: number; today: number; overdue: number };
    filters: { filter: string; course: number | null; priority: string | null; q: string | null };
}

const tabs = [
    { key: 'open', label: 'Terbuka' },
    { key: 'today', label: 'Hari ini' },
    { key: 'overdue', label: 'Terlambat' },
    { key: 'done', label: 'Selesai' },
    { key: 'all', label: 'Semua' },
];

export default function TasksIndex({ tasks, courses, counts, filters }: TasksIndexProps) {
    const [search, setSearch] = useState(filters.q ?? '');

    const apply = (overrides: Record<string, string | number | null>) => {
        const next: Record<string, string | number> = {
            filter: filters.filter,
            ...(filters.course ? { course: filters.course } : {}),
            ...(filters.priority ? { priority: filters.priority } : {}),
            ...(filters.q ? { q: filters.q } : {}),
        };

        for (const [key, value] of Object.entries(overrides)) {
            if (value === null || value === '') {
                delete next[key];
            } else {
                next[key] = value;
            }
        }

        router.get('/tugas', next, { preserveState: true, preserveScroll: true, replace: true });
    };

    const submitSearch = (event: FormEvent) => {
        event.preventDefault();
        apply({ q: search.trim() });
    };

    return (
        <AppShell title="Tugas" breadcrumb="Tugas">
            <PageHeader
                eyebrow="Manajemen tugas"
                title="Daftar tugas"
                description={`${counts.open} tugas terbuka. ${counts.today} jatuh tempo hari ini, ${counts.overdue} sudah lewat.`}
                actions={
                    <Link href="/tugas/baru" className="btn btn-primary btn-sm">
                        <Plus className="size-3.5" />
                        Tugas baru
                    </Link>
                }
            />

            <div className="surface overflow-hidden">
                <div className="flex flex-wrap items-center gap-1 border-b border-line-soft px-3 py-2.5">
                    {tabs.map((tab) => {
                        const active = filters.filter === tab.key;

                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => apply({ filter: tab.key })}
                                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                                    active ? 'bg-ink-950 text-white' : 'text-ink-500 hover:bg-paper hover:text-ink-900'
                                }`}
                            >
                                {tab.label}
                                {tab.key === 'open' && counts.open > 0 && (
                                    <span className={`tnum ml-1.5 text-[11px] ${active ? 'text-white/60' : 'text-ink-400'}`}>
                                        {counts.open}
                                    </span>
                                )}
                            </button>
                        );
                    })}

                    <form onSubmit={submitSearch} className="relative ml-auto w-full sm:w-56">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-ink-400" />
                        <input
                            className="field h-9 py-0 pl-8 text-[12.5px]"
                            placeholder="Cari tugas…"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </form>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-b border-line-soft bg-paper/40 px-4 py-2.5">
                    <SlidersHorizontal className="size-3.5 text-ink-400" />

                    <select
                        className="field h-8 w-auto py-0 pr-8 pl-2.5 text-[12px]"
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
                        className="field h-8 w-auto py-0 pr-8 pl-2.5 text-[12px]"
                        value={filters.priority ?? ''}
                        onChange={(event) => apply({ priority: event.target.value || null })}
                    >
                        <option value="">Semua prioritas</option>
                        <option value="urgent">Mendesak</option>
                        <option value="high">Tinggi</option>
                        <option value="normal">Normal</option>
                        <option value="low">Rendah</option>
                    </select>

                    {(filters.q || filters.course || filters.priority) && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearch('');
                                router.get('/tugas', { filter: filters.filter }, { preserveScroll: true, replace: true });
                            }}
                            className="ml-auto text-[11.5px] font-semibold text-ink-400 hover:text-ink-900"
                        >
                            Reset filter
                        </button>
                    )}
                </div>

                {tasks.length === 0 ? (
                    <EmptyState
                        icon={<ListChecks className="size-5" />}
                        title="Belum ada tugas di tampilan ini"
                        description="Ubah filter, atau tambahkan tugas baru untuk mulai mengisi daftar."
                        action={
                            <Link href="/tugas/baru" className="btn btn-secondary btn-sm">
                                <Plus className="size-3.5" />
                                Tambah tugas
                            </Link>
                        }
                    />
                ) : (
                    <div>
                        {tasks.map((task) => (
                            <TaskRow key={task.id} task={task} />
                        ))}
                    </div>
                )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11.5px] text-ink-400">
                <span className="inline-flex items-center gap-1.5">
                    <CalendarClock className="size-3.5" />
                    Tenggat terdekat diurutkan lebih dulu
                </span>
                <span>{counts.done} tugas sudah selesai</span>
            </div>
        </AppShell>
    );
}
