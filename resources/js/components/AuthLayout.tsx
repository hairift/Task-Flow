import { Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import type { ReactNode } from 'react';

import Logo from './Logo';

interface AuthLayoutProps {
    title: string;
    subtitle: string;
    children: ReactNode;
    footer: ReactNode;
}

const highlights = [
    'Daftar tugas dengan tenggat dan prioritas',
    'Kalkulator nilai, IP semester, dan target',
    'Koleksi materi serta kuis latihan',
];

export default function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
    return (
        <div className="grid min-h-screen lg:grid-cols-[0.92fr_1.08fr]">
            <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink-950 p-10 lg:flex">
                <div
                    className="pointer-events-none absolute -top-24 -right-24 size-[420px] rounded-full opacity-30 blur-3xl"
                    style={{ background: 'radial-gradient(circle, #0b63f6 0%, transparent 70%)' }}
                />

                <Link href="/" className="relative flex items-center gap-3">
                    <Logo className="h-9" markOnly />
                    <div>
                        <p className="text-[15px] font-extrabold leading-none tracking-tight text-white">TaskFlow</p>
                        <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-white/30">
                            Ruang belajar
                        </p>
                    </div>
                </Link>

                <div className="relative max-w-sm">
                    <h2 className="font-display text-[30px] leading-[1.2] text-white">
                        Semester yang rapi dimulai dari satu tempat.
                    </h2>
                    <ul className="mt-6 space-y-3">
                        {highlights.map((item) => (
                            <li key={item} className="flex items-start gap-2.5 text-[12.5px] leading-relaxed text-white/60">
                                <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full bg-brand text-white">
                                    <Check className="size-2.5" strokeWidth={3} />
                                </span>
                                {item}
                            </li>
                        ))}
                    </ul>
                </div>

                <p className="relative text-[10.5px] text-white/25">
                    Laravel Rust · Inertia · React · MariaDB
                </p>
            </aside>

            <main className="flex items-center justify-center px-5 py-10 sm:px-10">
                <div className="w-full max-w-[400px]">
                    <Link href="/" className="mb-8 inline-flex items-center gap-2.5 lg:hidden">
                        <Logo className="h-9" markOnly />
                        <span className="text-[16px] font-extrabold tracking-tight text-ink-900">TaskFlow</span>
                    </Link>

                    <h1 className="text-[26px] leading-tight">{title}</h1>
                    <p className="mt-2 text-[13px] leading-relaxed text-ink-500">{subtitle}</p>

                    <div className="mt-7">{children}</div>

                    <div className="mt-6 text-[12.5px] text-ink-500">{footer}</div>
                </div>
            </main>
        </div>
    );
}
