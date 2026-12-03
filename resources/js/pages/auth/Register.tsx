import { Head, Link, useForm } from '@inertiajs/react';
import { Loader2, UserPlus } from 'lucide-react';
import type { FormEvent } from 'react';

import AuthLayout from '../../components/AuthLayout';
import Field from '../../components/Field';

interface RegisterForm {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
    semester: string;
}

export default function Register() {
    const form = useForm<RegisterForm>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        semester: '1',
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/daftar', { onFinish: () => form.reset('password', 'password_confirmation') });
    };

    return (
        <AuthLayout
            title="Buat akun TaskFlow"
            subtitle="Gratis, tanpa verifikasi berbelit. Langsung bisa dipakai."
            footer={
                <p>
                    Sudah punya akun?{' '}
                    <Link href="/masuk" className="link">
                        Masuk
                    </Link>
                </p>
            }
        >
            <Head title="Daftar · TaskFlow" />

            <form onSubmit={submit} className="space-y-4">
                <Field label="Nama lengkap" name="name" error={form.errors.name}>
                    <input
                        id="name"
                        className="field"
                        autoComplete="name"
                        autoFocus
                        placeholder="Arif Triyana"
                        value={form.data.name}
                        onChange={(event) => form.setData('name', event.target.value)}
                    />
                </Field>

                <Field label="Email" name="email" error={form.errors.email}>
                    <input
                        id="email"
                        type="email"
                        className="field"
                        autoComplete="email"
                        placeholder="nama@kampus.ac.id"
                        value={form.data.email}
                        onChange={(event) => form.setData('email', event.target.value)}
                    />
                </Field>

                <div className="grid grid-cols-2 gap-3">
                    <Field label="Kata sandi" name="password" error={form.errors.password}>
                        <input
                            id="password"
                            type="password"
                            className="field"
                            autoComplete="new-password"
                            placeholder="Min. 8 karakter"
                            value={form.data.password}
                            onChange={(event) => form.setData('password', event.target.value)}
                        />
                    </Field>

                    <Field label="Ulangi sandi" name="password_confirmation">
                        <input
                            id="password_confirmation"
                            type="password"
                            className="field"
                            autoComplete="new-password"
                            placeholder="Ulangi"
                            value={form.data.password_confirmation}
                            onChange={(event) => form.setData('password_confirmation', event.target.value)}
                        />
                    </Field>
                </div>

                <Field label="Semester saat ini" name="semester" error={form.errors.semester}>
                    <select
                        id="semester"
                        className="field"
                        value={form.data.semester}
                        onChange={(event) => form.setData('semester', event.target.value)}
                    >
                        {Array.from({ length: 14 }, (_, index) => index + 1).map((semester) => (
                            <option key={semester} value={semester}>
                                Semester {semester}
                            </option>
                        ))}
                    </select>
                </Field>

                <button type="submit" className="btn btn-primary w-full" disabled={form.processing}>
                    {form.processing ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
                    Buat akun
                </button>
            </form>
        </AuthLayout>
    );
}
