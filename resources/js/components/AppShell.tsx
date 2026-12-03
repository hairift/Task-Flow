import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpenText,
    Calculator,
    Check,
    ChevronDown,
    ClipboardCheck,
    FolderClosed,
    LayoutDashboard,
    ListChecks,
    LogOut,
    Menu,
    Plus,
    Settings,
    X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';

import { isActive, useCurrentPath, useShared } from '../lib/shared';
import Logo from './Logo';

interface AppShellProps {
    title: string;
    breadcrumb?: string;
    actions?: ReactNode;
    children: ReactNode;
}

const sections = [
    {
        label: 'Harian',
        items: [
            { href: '/dasbor', label: 'Dasbor', icon: LayoutDashboard, exact: true },
            { href: '/tugas', label: 'Tugas', icon: ListChecks, badge: true },
            { href: '/mata-kuliah', label: 'Mata kuliah', icon: BookOpenText },
            { href: '/nilai', label: 'Nilai & IP', icon: Calculator },
        ],
    },
    {
        label: 'Perpustakaan',
        items: [
            { href: '/materi', label: 'Koleksi materi', icon: FolderClosed },
            { href: '/kuis', label: 'Kuis latihan', icon: ClipboardCheck },
        ],
    },
    {
        label: 'Akun',
        items: [{ href: '/profil', label: 'Profil & pengaturan', icon: Settings }],
    },
];

export default function AppShell({ title, breadcrumb, actions, children }: AppShellProps) {
    const { auth, nav, toast } = useShared();
    const path = useCurrentPath();
    const [sidebar, setSidebar] = useState(false);
    const [menu, setMenu] = useState(false);
    const [notice, setNotice] = useState<string | null>(toast ?? null);

    const user = auth.user;

    useEffect(() => {
        setNotice(toast ?? null);
    }, [toast]);

    useEffect(() => {
        if (!notice) {
            return;
        }

        const timer = window.setTimeout(() => setNotice(null), 5200);

        return () => window.clearTimeout(timer);
    }, [notice]);

    useEffect(() => {
        setSidebar(false);
        setMenu(false);
    }, [path]);

    return (
        <div className="min-h-screen">
            <Head title={`${title} · TaskFlow`} />

            {sidebar && (
                <button
                    type="button"
                    aria-label="Tutup menu"
                    className="fixed inset-0 z-30 bg-ink-950/50 backdrop-blur-sm lg:hidden"
                    onClick={() => setSidebar(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col bg-ink-950 transition-transform duration-200 ease-out lg:translate-x-0 ${
                    sidebar ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex items-center gap-3 px-5 pt-6 pb-5">
                    <Logo className="h-9" markOnly />
                    <div className="min-w-0">
                        <p className="text-[15px] font-extrabold leading-none tracking-tight text-white">TaskFlow</p>
                        <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-white/30">
                            Ruang belajar
                        </p>
                    </div>
                    <button
                        type="button"
                        className="btn-icon ml-auto text-white/40 hover:bg-white/10 hover:text-white lg:hidden"
                        onClick={() => setSidebar(false)}
                        aria-label="Tutup"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <nav className="flex-1 overflow-y-auto px-3 pb-5">
                    {sections.map((section) => (
                        <div key={section.label}>
                            <p className="px-3 pt-4 pb-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-white/25">
                                {section.label}
                            </p>

                            {section.items.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(path, item.href, 'exact' in item ? item.exact : false);

                                return (
                                    <Link
                                        key={item.href}
                                        href={item.href}
                                        className={`nav-link ${active ? 'nav-link-active' : ''}`}
                                    >
                                        <Icon className="size-[18px]" />
                                        {item.label}
                                        {item.badge && nav.openTasks > 0 && (
                                            <span className="tnum ml-auto rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-white/70">
                                                {nav.openTasks}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    ))}
                </nav>

                <div className="space-y-3 border-t border-white/8 px-4 py-4">
                    <div className="rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2.5">
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-white/70">
                            <span className="size-1.5 rounded-full bg-emerald-400" />
                            Mesin Rust aktif
                        </div>
                        <p className="mt-1 text-[10.5px] leading-relaxed text-white/35">
                            Laravel Rust · MariaDB
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-white">
                            {user?.initials}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-[12.5px] font-semibold text-white">{user?.name}</p>
                            <p className="truncate text-[10.5px] text-white/40">Semester {user?.semester}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => router.post('/keluar')}
                            className="btn-icon text-white/40 hover:bg-white/10 hover:text-white"
                            title="Keluar"
                            aria-label="Keluar"
                        >
                            <LogOut className="size-4" />
                        </button>
                    </div>
                </div>
            </aside>

            <div className="lg:pl-[264px]">
                <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur-md">
                    <div className="flex h-16 items-center gap-3 px-4 sm:px-7">
                        <button
                            type="button"
                            className="btn-icon lg:hidden"
                            onClick={() => setSidebar(true)}
                            aria-label="Buka menu"
                        >
                            <Menu className="size-5" />
                        </button>

                        <p className="hidden text-[12px] font-medium text-ink-400 sm:block">{breadcrumb ?? 'Ruang kerja'}</p>

                        <div className="ml-auto flex items-center gap-2">
                            {actions}

                            <Link href="/tugas/baru" className="btn btn-primary btn-sm">
                                <Plus className="size-4" />
                                <span className="hidden sm:inline">Tugas baru</span>
                                <span className="sm:hidden">Tugas</span>
                            </Link>

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setMenu((open) => !open)}
                                    className="flex items-center gap-2 rounded-full border border-line bg-surface py-1 pr-2.5 pl-1 transition-colors hover:border-ink-400/40"
                                >
                                    <span className="flex size-7 items-center justify-center rounded-full bg-ink-950 text-[10px] font-bold text-white">
                                        {user?.initials}
                                    </span>
                                    <ChevronDown className="size-3.5 text-ink-400" />
                                </button>

                                {menu && (
                                    <>
                                        <button
                                            type="button"
                                            aria-label="Tutup menu akun"
                                            className="fixed inset-0 z-10 cursor-default"
                                            onClick={() => setMenu(false)}
                                        />
                                        <div className="absolute top-11 right-0 z-20 w-56 overflow-hidden rounded-xl border border-line bg-surface p-1.5 shadow-pop">
                                            <div className="px-3 py-2">
                                                <p className="truncate text-[12.5px] font-semibold text-ink-900">
                                                    {user?.name}
                                                </p>
                                                <p className="truncate text-[11px] text-ink-400">{user?.email}</p>
                                            </div>
                                            <Link
                                                href="/profil"
                                                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium text-ink-700 hover:bg-paper"
                                            >
                                                <Settings className="size-4 text-ink-400" />
                                                Profil & pengaturan
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={() => router.post('/keluar')}
                                                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[12.5px] font-medium text-danger hover:bg-danger-soft"
                                            >
                                                <LogOut className="size-4" />
                                                Keluar
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1180px] px-4 py-8 sm:px-7 lg:py-10">{children}</main>
            </div>

            {notice && (
                <div className="animate-rise fixed right-5 bottom-5 z-50 flex max-w-sm items-start gap-3 rounded-xl border border-line bg-surface px-4 py-3 shadow-pop">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success-soft text-success">
                        <Check className="size-3.5" />
                    </span>
                    <p className="text-[13px] leading-relaxed text-ink-700">{notice}</p>
                    <button
                        type="button"
                        className="btn-icon -mt-1 -mr-1 size-7 shrink-0"
                        onClick={() => setNotice(null)}
                        aria-label="Tutup notifikasi"
                    >
                        <X className="size-3.5" />
                    </button>
                </div>
            )}
        </div>
    );
}

/** Tombol sekunder kecil yang sering dipakai di kepala halaman. */
export function HeaderLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <Link href={href} className="btn btn-secondary btn-sm">
            {children}
            <ArrowRight className="size-3.5" />
        </Link>
    );
}
