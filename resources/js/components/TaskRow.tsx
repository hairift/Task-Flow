import { Link, router } from '@inertiajs/react';
import { Check } from 'lucide-react';

import { PRIORITY_TONE, STATUS_TONE } from '../lib/format';
import type { TaskItem } from '../types';

interface TaskRowProps {
    task: TaskItem;
    showCourse?: boolean;
    compact?: boolean;
}

/** Satu baris tugas dengan aksi cepat menandai selesai. */
export default function TaskRow({ task, showCourse = true, compact = false }: TaskRowProps) {
    const done = task.status === 'done';

    const toggle = () => {
        router.patch(
            `/tugas/${task.id}/status`,
            { status: done ? 'todo' : 'done' },
            { preserveScroll: true },
        );
    };

    const late = task.daysLeft !== null && task.daysLeft < 0 && !done;

    return (
        <div className={compact ? 'flex items-start gap-3 border-b border-line-soft px-5 py-3 last:border-b-0' : 'task-row'}>
            <button
                type="button"
                onClick={toggle}
                className={`checkbox ${done ? 'checkbox-done' : 'hover:border-brand'}`}
                aria-label={done ? 'Tandai belum selesai' : 'Tandai selesai'}
            >
                {done && <Check className="size-3" strokeWidth={3} />}
            </button>

            <div className="min-w-0 flex-1">
                <Link
                    href={`/tugas/${task.id}`}
                    className={`block truncate text-[13px] font-semibold hover:text-brand ${
                        done ? 'text-ink-400 line-through' : 'text-ink-900'
                    }`}
                >
                    {task.title}
                </Link>
                <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-ink-400">
                    {showCourse && <span className="truncate">{task.courseName ?? 'Tanpa mata kuliah'}</span>}
                    {showCourse && task.dueLabel && <span className="text-ink-400/50">·</span>}
                    {task.dueLabel && (
                        <span className={late ? 'font-semibold text-danger' : ''}>{task.dueLabel}</span>
                    )}
                </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
                {!done && task.progress > 0 && (
                    <span className="tnum hidden text-[11px] font-semibold text-ink-400 sm:inline">{task.progress}%</span>
                )}
                <span className={`badge ${PRIORITY_TONE[task.priority] ?? 'badge-neutral'}`}>
                    {task.priorityLabel}
                </span>
                {done && <span className={`badge ${STATUS_TONE.done}`}>Selesai</span>}
            </div>
        </div>
    );
}
