import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowRight, Loader2 } from 'lucide-react';
import type { FormEvent } from 'react';

import AuthLayout from '../../components/AuthLayout';
import Field from '../../components/Field';

interface LoginForm {
    email: string;
    password: string;
    remember: boolean;
}

export default function Login() {
    const form = useForm<LoginForm>({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (event: FormEvent) => {
        event.preventDefault();
        form.post('/masuk', { onFinish: () => form.reset('password') });
    };

    return (
        <AuthLayout
            title="Masuk ke TaskFlow"
            subtitle="Lanjutkan dari tempat terakhir kamu berhenti."
            footer={
                <p>
                    Belum punya akun?{' '}
                    <Link href="/daftar" className="link">
                        Daftar sekarang
                    </Link>
                </p>
            }
        >
            <Head title="Masuk · TaskFlow" />

            <form onSubmit={submit} className="space-y-4">
                <Field label="Email" name="email" error={form.errors.email}>
                    <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        autoFocus
                        className="field"
                        placeholder="nama@kampus.ac.id"
                        value={form.data.email}
                        onChange={(event) => form.setData('email', event.target.value)}
                    />
                </Field>

                <Field label="Kata sandi" name="password" error={form.errors.password}>
                    <input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        className="field"
                        placeholder="••••••••"
                        value={form.data.password}
                        onChange={(event) => form.setData('password', event.target.value)}
                    />
                </Field>

                <label className="flex cursor-pointer items-center gap-2.5 text-[12.5px] text-ink-500">
                    <input
                        type="checkbox"
                        className="size-4 rounded border-line text-brand focus:ring-brand/30"
                        checked={form.data.remember}
                        onChange={(event) => form.setData('remember', event.target.checked)}
                    />
                    Ingat saya di perangkat ini
                </label>

                <button type="submit" className="btn btn-primary w-full" disabled={form.processing}>
                    {form.processing ? <Loader2 className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
                    Masuk
                </button>
            </form>

            <div className="mt-6 rounded-xl border border-line bg-paper/70 px-3.5 py-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-400">Akun demo</p>
                <p className="mt-1 text-[12px] text-ink-500">
                    <span className="font-semibold text-ink-700">arif@taskflow.test</span> · kata sandi{' '}
                    <span className="font-semibold text-ink-700">password</span>
                </p>
            </div>
        </AuthLayout>
    );
}
