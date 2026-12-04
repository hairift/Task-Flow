import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    BookOpenText,
    CalendarClock,
    ClipboardCheck,
    FolderClosed,
    GraduationCap,
    LayoutDashboard,
    ListChecks,
    ShieldCheck,
    Sparkles,
    Target,
} from 'lucide-react';

import Logo from '../components/Logo';
import { useShared } from '../lib/shared';

const features = [
    {
        icon: ListChecks,
        title: 'Tugas yang tidak lolos',
        body: 'Tenggat, prioritas, dan progres dalam satu daftar. Tandai selesai langsung dari dasbor.',
    },
    {
        icon: GraduationCap,
        title: 'Nilai dan IP transparan',
        body: 'Bobot tiap komponen dihitung otomatis. Lihat huruf mutu, IP semester, dan target yang realistis.',
    },
    {
        icon: FolderClosed,
        title: 'Materi tersimpan rapi',
        body: 'Unggah slide, PDF, dan catatan. Kelompokkan per mata kuliah agar mudah ditemukan sebelum ujian.',
    },
    {
        icon: ClipboardCheck,
        title: 'Kuis dari materi sendiri',
        body: 'Buat soal pilihan ganda, kerjakan, lalu baca pembahasan untuk setiap jawaban yang salah.',
    },
];

export default function Welcome() {
    const { auth, signedIn } = useShared() as { auth: { user: { name: string } | null }; signedIn?: boolean };
    const signed = signedIn ?? Boolean(auth.user);

    return (
        <>
            <Head title="TaskFlow — ruang kerja mahasiswa" />

            <div className="min-h-screen overflow-x-clip bg-paper">
                <header className="mx-auto flex h-20 w-full max-w-[1120px] items-center px-5 sm:px-8">
                    <Link href="/" className="flex items-center gap-2.5">
                        <Logo className="h-10" markOnly />
                        <span className="text-[17px] font-extrabold tracking-tight text-ink-900">TaskFlow</span>
                    </Link>
                    <nav className="ml-auto flex items-center gap-2">
                        {signed ? (
                            <Link href="/dasbor" className="btn btn-primary btn-sm">
                                Buka dasbor
                                <ArrowRight className="size-3.5" />
                            </Link>
                        ) : (
                            <>
                                <Link href="/masuk" className="btn btn-ghost btn-sm">
                                    Masuk
                                </Link>
                                <Link href="/daftar" className="btn btn-primary btn-sm">
                                    Mulai gratis
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <main className="mx-auto w-full max-w-[1120px] px-5 pb-20 sm:px-8">
                    <section className="grid items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
                        <div>
                            <span className="badge badge-brand">
                                <Sparkles className="size-3.5" />
                                Dibangun dengan Laravel Rust
                            </span>

                            <h1 className="mt-5 text-[38px] leading-[1.08] tracking-tight sm:text-[50px]">
                                Satu ruang kerja untuk
                                <br />
                                <span className="text-brand">tugas, nilai, dan materi</span>
                                <br />
                                kuliahmu.
                            </h1>

                            <p className="mt-5 max-w-xl text-[14.5px] leading-relaxed text-ink-500">
                                TaskFlow menggabungkan daftar tugas, kalkulator nilai, koleksi materi, dan kuis latihan.
                                Tanpa fitur berlebihan — hanya hal yang benar-benar dipakai mahasiswa setiap hari.
                            </p>

                            <div className="mt-7 flex flex-wrap items-center gap-2.5">
                                <Link href={signed ? '/dasbor' : '/daftar'} className="btn btn-primary">
                                    {signed ? 'Lanjut ke dasbor' : 'Buat akun mahasiswa'}
                                    <ArrowRight className="size-4" />
                                </Link>
                                <Link href="/masuk" className="btn btn-secondary">
                                    Sudah punya akun
                                </Link>
                            </div>

                            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11.5px] font-medium text-ink-400">
                                <span className="inline-flex items-center gap-1.5">
                                    <ShieldCheck className="size-3.5" /> Data tersimpan per akun
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <Target className="size-3.5" /> Target IP yang bisa diukur
                                </span>
                            </div>
                        </div>

                        <div className="relative">
                            <div className="absolute -inset-6 -z-10 rounded-[32px] bg-brand-50/70 blur-2xl" />
                            <div className="surface overflow-hidden p-2">
                                <div className="rounded-[13px] bg-ink-950 p-4">
                                    <div className="flex items-center justify-between">
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/35">
                                            Dasbor hari ini
                                        </p>
                                        <span className="badge bg-white/10 text-white/70">Semester 5</span>
                                    </div>

                                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                                        {[
                                            { label: 'Tugas terbuka', value: '8', icon: ListChecks },
                                            { label: 'Jatuh tempo', value: '1', icon: CalendarClock },
                                            { label: 'IP semester', value: '4,00', icon: GraduationCap },
                                            { label: 'Rata-rata kuis', value: '86%', icon: ClipboardCheck },
                                        ].map((stat) => (
                                            <div key={stat.label} className="rounded-xl bg-white/[0.06] p-3">
                                                <stat.icon className="size-3.5 text-white/40" />
                                                <p className="tnum mt-2 font-display text-[24px] leading-none text-white">
                                                    {stat.value}
                                                </p>
                                                <p className="mt-1 text-[10px] text-white/40">{stat.label}</p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="mt-2.5 rounded-xl bg-white/[0.06] p-3">
                                        <div className="flex items-center justify-between">
                                            <p className="text-[11px] font-semibold text-white/70">
                                                Menyelesaikan fitur autentikasi
                                            </p>
                                            <span className="badge bg-danger/20 text-red-200">Mendesak</span>
                                        </div>
                                        <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                                            <div className="h-full w-[60%] rounded-full bg-brand-500" />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 px-3 py-3">
                                    <LayoutDashboard className="size-3.5 text-ink-400" />
                                    <p className="text-[11px] text-ink-400">
                                        Tugas, nilai, materi, dan kuis dalam satu alur.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="grid gap-3 sm:grid-cols-2">
                        {features.map((feature) => (
                            <div key={feature.title} className="surface p-5">
                                <span className="flex size-9 items-center justify-center rounded-xl bg-brand-50 text-brand">
                                    <feature.icon className="size-[18px]" />
                                </span>
                                <h2 className="mt-3.5 text-[16px]">{feature.title}</h2>
                                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-500">{feature.body}</p>
                            </div>
                        ))}
                    </section>

                    <section className="surface mt-4 flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-[19px]">Siap merapikan semester ini?</h2>
                            <p className="mt-1 text-[12.5px] text-ink-500">
                                Buat akun, tambahkan mata kuliah, lalu biarkan TaskFlow menghitung sisanya.
                            </p>
                        </div>
                        <Link href={signed ? '/dasbor' : '/daftar'} className="btn btn-primary">
                            {signed ? 'Buka dasbor' : 'Mulai sekarang'}
                            <ArrowRight className="size-4" />
                        </Link>
                    </section>
                </main>

                <footer className="border-t border-line">
                    <div className="mx-auto flex w-full max-w-[1120px] flex-col gap-2 px-5 py-6 text-[11.5px] text-ink-400 sm:flex-row sm:items-center sm:justify-between sm:px-8">
                        <p>TaskFlow · ruang kerja mahasiswa</p>
                        <p className="inline-flex items-center gap-1.5">
                            <BookOpenText className="size-3.5" />
                            Laravel Rust · Inertia · React · MariaDB
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
