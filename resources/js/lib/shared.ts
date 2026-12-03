import { usePage } from '@inertiajs/react';

import type { PageProps } from '../types';

/** Props bersama yang dikirim HandleInertiaRequests ke setiap halaman. */
export function useShared(): PageProps {
    return usePage().props as unknown as PageProps;
}

/** Path aktif tanpa query string, untuk menandai menu navigasi. */
export function useCurrentPath(): string {
    const url = usePage().url;

    return url.split('?')[0] ?? '/';
}

export function isActive(path: string, href: string, exact = false): boolean {
    if (exact) {
        return path === href;
    }

    return path === href || path.startsWith(`${href}/`);
}
