import { useForm } from '@inertiajs/react';
import { BookOpenText, ClipboardCheck, FolderClosed, KeyRound, ListChecks, Loader2, Save, ShieldCheck } from 'lucide-react';
import type { FormEvent } from 'react';

import AppShell from '../../components/AppShell';
import Field from '../../components/Field';
import PageHeader from '../../components/PageHeader';

interface ProfileProps {
    profile: {
        name: string;
        email: string;
        semester: number;
        studyProgram: string | null;
        targetGpa: number | null;
        initials: string;
        memberSince: string;
    };
    stats: {
        courses: number;
        tasks: number;
        documents: number;
        quizzes: number;
    };
}

const statCards = [
    { key: 'courses', label: 'Mata kuliah', icon: BookOpenText },
    { key: 'tasks', label: 'Tugas', icon: ListChecks },
    { key: 'documents', label: 'Materi', icon: FolderClosed },
    { key: 'quizzes', label: 'Kuis', icon: ClipboardCheck },
] as const;

export default function ProfileEdit({ profile, stats }: ProfileProps) {
    const profileForm = useForm({
        name: profile.name,
        semester: String(profile.semester),
        study_program: profile.studyProgram ?? '',
        target_gpa: profile.targetGpa === null ? '' : String(profile.targetGpa),
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const submitProfile = (event: FormEvent) => {
        event.preventDefault();
        profileForm.put('/profil', { preserveScroll: true });
    };

    const submitPassword = (event: FormEvent) => {
        event.preventDefault();
        passwordForm.put('/profil/sandi', {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <AppShell title="Profil & pengaturan" breadcrumb="Akun / Profil">
            <PageHeader
                eyebrow="Akun"
                title="Profil & pengaturan"
                description="Data di sini dipakai untuk menghitung IP, menyusun target nilai, dan menyapa kamu di dasbor."
            />

            <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr] lg:items-start">
                <div className="space-y-4">
                    <section className="surface p-5 sm:p-6">
                        <div className="mb-5 flex items-center gap-3.5">
                            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-ink-950 text-[14px] font-bold text-white">
                                {profile.initials}
                            </span>
                            <div className="min-w-0">
                                <p className="truncate text-[15px] font-bold text-ink-900">{profile.name}</p>
                                <p className="truncate text-[12px] text-ink-400">{profile.email}</p>
                            </div>
                        </div>

                        <form onSubmit={submitProfile}>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <Field label="Nama lengkap" name="name" error={profileForm.errors.name} className="sm:col-span-2">
                                    <input
                                        id="name"
                                        className="field"
                                        autoComplete="name"
                                        value={profileForm.data.name}
                                        onChange={(event) => profileForm.setData('name', event.target.value)}
                                    />
                                </Field>

                                <Field
                                    label="Program studi"
                                    name="study_program"
                                    error={profileForm.errors.study_program}
                                    hint="Ditampilkan di dasbor dan dokumen."
                                >
                                    <input
                                        id="study_program"
                                        className="field"
                                        placeholder="Teknik Informatika"
                                        value={profileForm.data.study_program}
                                        onChange={(event) => profileForm.setData('study_program', event.target.value)}
                                    />
                                </Field>

                                <Field label="Semester aktif" name="semester" error={profileForm.errors.semester}>
                                    <select
                                        id="semester"
                                        className="field"
                                        value={profileForm.data.semester}
                                        onChange={(event) => profileForm.setData('semester', event.target.value)}
                                    >
                                        {Array.from({ length: 14 }, (_, index) => index + 1).map((semester) => (
                                            <option key={semester} value={semester}>
                                                Semester {semester}
                                            </option>
                                        ))}
                                    </select>
                                </Field>

                                <Field
                                    label="Target IP"
                                    name="target_gpa"
                                    error={profileForm.errors.target_gpa}
                                    hint="Skala 0–4. Dipakai untuk menghitung nilai minimum yang kamu butuhkan."
                                    className="sm:col-span-2"
                                >
                                    <input
                                        id="target_gpa"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="4"
                                        className="field tnum"
                                        placeholder="3.75"
                                        value={profileForm.data.target_gpa}
                                        onChange={(event) => profileForm.setData('target_gpa', event.target.value)}
                                    />
                                </Field>
                            </div>

                            <div className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                                <p className="text-[11.5px] text-ink-400">Anggota sejak {profile.memberSince}</p>
                                <button type="submit" className="btn btn-primary btn-sm" disabled={profileForm.processing}>
                                    {profileForm.processing ? (
                                        <Loader2 className="size-3.5 animate-spin" />
                                    ) : (
                                        <Save className="size-3.5" />
                                    )}
                                    Simpan profil
                                </button>
                            </div>
                        </form>
                    </section>

                    <section className="surface p-5 sm:p-6">
                        <div className="mb-4 flex items-start gap-3">
                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                                <KeyRound className="size-4" />
                            </span>
                            <div>
                                <h2 className="text-[14px] font-bold text-ink-900">Kata sandi</h2>
                                <p className="mt-0.5 text-[11.5px] leading-relaxed text-ink-400">
                                    Minimal 8 karakter. Setelah diganti, perangkat lain otomatis keluar.
                                </p>
                            </div>
                        </div>

                        <form onSubmit={submitPassword}>
                            <Field
                                label="Kata sandi saat ini"
                                name="current_password"
                                error={passwordForm.errors.current_password}
                            >
                                <input
                                    id="current_password"
                                    type="password"
                                    autoComplete="current-password"
                                    className="field"
                                    value={passwordForm.data.current_password}
                                    onChange={(event) => passwordForm.setData('current_password', event.target.value)}
                                />
                            </Field>

                            <div className="mt-4 grid gap-4 sm:grid-cols-2">
                                <Field label="Kata sandi baru" name="password" error={passwordForm.errors.password}>
                                    <input
                                        id="password"
                                        type="password"
                                        autoComplete="new-password"
                                        className="field"
                                        value={passwordForm.data.password}
                                        onChange={(event) => passwordForm.setData('password', event.target.value)}
                                    />
                                </Field>

                                <Field
                                    label="Ulangi kata sandi baru"
                                    name="password_confirmation"
                                    error={passwordForm.errors.password_confirmation}
                                >
                                    <input
                                        id="password_confirmation"
                                        type="password"
                                        autoComplete="new-password"
                                        className="field"
                                        value={passwordForm.data.password_confirmation}
                                        onChange={(event) =>
                                            passwordForm.setData('password_confirmation', event.target.value)
                                        }
                                    />
                                </Field>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-secondary btn-sm mt-5"
                                disabled={passwordForm.processing}
                            >
                                {passwordForm.processing ? (
                                    <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                    <ShieldCheck className="size-3.5" />
                                )}
                                Perbarui kata sandi
                            </button>
                        </form>
                    </section>
                </div>

                <aside className="space-y-4">
                    <section className="surface p-5">
                        <p className="eyebrow mb-3">Ringkasan ruang belajar</p>
                        <div className="grid grid-cols-2 gap-2.5">
                            {statCards.map((card) => {
                                const Icon = card.icon;

                                return (
                                    <div key={card.key} className="rounded-xl border border-line bg-paper/60 px-3 py-3">
                                        <Icon className="size-4 text-ink-400" />
                                        <p className="tnum mt-2 text-[20px] leading-none font-bold text-ink-900">
                                            {stats[card.key]}
                                        </p>
                                        <p className="mt-1 text-[10.5px] font-medium text-ink-400">{card.label}</p>
                                    </div>
                                );
                            })}
                        </div>
                    </section>

                    <section className="surface p-5">
                        <p className="eyebrow mb-3">Cara TaskFlow menghitung</p>
                        <ul className="space-y-2.5 text-[11.5px] leading-relaxed text-ink-500">
                            <li>
                                <span className="font-semibold text-ink-800">Nilai akhir</span> adalah rata-rata berbobot
                                komponen yang sudah dinilai.
                            </li>
                            <li>
                                <span className="font-semibold text-ink-800">IP semester</span> menjumlahkan mutu tiap mata
                                kuliah dibagi total SKS.
                            </li>
                            <li>
                                <span className="font-semibold text-ink-800">Target IP</span> menentukan nilai minimum pada
                                komponen yang belum dinilai.
                            </li>
                        </ul>
                    </section>
                </aside>
            </div>
        </AppShell>
    );
}
