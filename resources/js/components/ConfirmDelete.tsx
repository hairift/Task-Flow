import { router } from '@inertiajs/react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { useState, type ReactNode } from 'react';

interface ConfirmDeleteProps {
    url: string;
    title: string;
    message: string;
    label?: string;
    trigger?: ReactNode;
    className?: string;
}

/** Konfirmasi sebelum menghapus data, dengan modal yang ringan. */
export default function ConfirmDelete({
    url,
    title,
    message,
    label = 'Hapus',
    trigger,
    className = 'btn btn-danger btn-sm',
}: ConfirmDeleteProps) {
    const [open, setOpen] = useState(false);
    const [busy, setBusy] = useState(false);

    const remove = () => {
        setBusy(true);
        router.delete(url, {
            preserveScroll: true,
            onFinish: () => {
                setBusy(false);
                setOpen(false);
            },
        });
    };

    return (
        <>
            <button type="button" className={className} onClick={() => setOpen(true)}>
                {trigger ?? (
                    <>
                        <Trash2 className="size-3.5" />
                        {label}
                    </>
                )}
            </button>

            {open && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center px-4">
                    <button
                        type="button"
                        aria-label="Batal"
                        className="absolute inset-0 cursor-default bg-ink-950/50 backdrop-blur-sm"
                        onClick={() => setOpen(false)}
                    />
                    <div className="animate-rise relative w-full max-w-[400px] rounded-2xl border border-line bg-surface p-6 shadow-pop">
                        <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-danger-soft text-danger">
                            <AlertTriangle className="size-5" />
                        </span>
                        <h2 className="text-[20px] leading-snug">{title}</h2>
                        <p className="mt-2 text-[13px] leading-relaxed text-ink-500">{message}</p>
                        <div className="mt-6 flex justify-end gap-2">
                            <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>
                                Batal
                            </button>
                            <button type="button" className="btn btn-danger" onClick={remove} disabled={busy}>
                                {busy ? 'Menghapus…' : label}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
