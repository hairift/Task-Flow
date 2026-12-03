import type { ReactNode } from 'react';

interface FieldProps {
    label: string;
    name: string;
    error?: string;
    hint?: string;
    children: ReactNode;
    className?: string;
}

/** Label, kontrol, pesan galat, dan petunjuk dalam satu blok konsisten. */
export default function Field({ label, name, error, hint, children, className = '' }: FieldProps) {
    return (
        <div className={className}>
            <label className="field-label" htmlFor={name}>
                {label}
            </label>
            {children}
            {error ? (
                <p className="field-error">{error}</p>
            ) : (
                hint && <p className="field-hint">{hint}</p>
            )}
        </div>
    );
}
