import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Compass } from 'lucide-react';

import Logo from '../components/Logo';

interface ErrorPageProps {
    status?: number;
    message?: string;
}

const titles: Record<number, string> = {
    403: 'Akses ditolak',
    404: 'Halaman tidak ditemukan',
    419: 'Sesi kedaluwarsa',
    429: 'Terlalu banyak permintaan',
    500: 'Ada yang tidak berjalan',
    503: 'Layanan tidak tersedia',
};

export default function Error({ status = 404, message }: ErrorPageProps) {
    const title = titles[status] ?? 'Terjadi kesalahan';

    return (
        <>
            <Head title={`${status} · TaskFlow`} />

            <div className="flex min-h-screen items-center justify-center bg-paper px-5">
                <div className="w-full max-w-md text-center">
                    <Logo className="mx-auto h-11" />

                    <p className="tnum mt-8 font-display text-[64px] leading-none text-ink-950">{status}</p>
                    <h1 className="mt-3 text-[22px]">{title}</h1>
                    <p className="mx-auto mt-2 max-w-sm text-[13px] leading-relaxed text-ink-500">
                        {message ?? 'Halaman yang kamu cari tidak tersedia atau sudah dipindahkan.'}
                    </p>

                    <div className="mt-7 flex items-center justify-center gap-2">
                        <Link href="/dasbor" className="btn btn-primary">
                            <Compass className="size-4" />
                            Kembali ke dasbor
                        </Link>
                        <Link href="/" className="btn btn-secondary">
                            <ArrowLeft className="size-4" />
                            Beranda
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
