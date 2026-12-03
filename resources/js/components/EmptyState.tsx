import type { ReactNode } from 'react';

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
}

export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            {icon && (
                <span className="mb-3 flex size-11 items-center justify-center rounded-full bg-paper text-ink-400">
                    {icon}
                </span>
            )}
            <p className="text-[14px] font-semibold text-ink-900">{title}</p>
            {description && <p className="mt-1.5 max-w-sm text-[12.5px] leading-relaxed text-ink-500">{description}</p>}
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
