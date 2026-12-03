export function formatNumber(value: number | null | undefined, digits = 2): string {
    if (value === null || value === undefined || Number.isNaN(value)) {
        return '—';
    }

    return value.toLocaleString('id-ID', {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    });
}

export function formatScore(value: number | null | undefined): string {
    if (value === null || value === undefined) {
        return '—';
    }

    return Number.isInteger(value) ? value.toString() : value.toFixed(1).replace('.', ',');
}

export function formatDate(iso: string | null | undefined): string {
    if (!iso) {
        return '—';
    }

    const [date] = iso.split('T');
    const [year, month, day] = date.split('-');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    return `${Number(day)} ${months[Number(month) - 1]} ${year}`;
}

export function plural(count: number, singular: string, pluralForm?: string): string {
    return `${count} ${count === 1 ? singular : (pluralForm ?? singular)}`;
}

export function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

export const PRIORITY_TONE: Record<string, string> = {
    urgent: 'badge-danger',
    high: 'badge-warning',
    normal: 'badge-info',
    low: 'badge-neutral',
};

export const STATUS_TONE: Record<string, string> = {
    todo: 'badge-neutral',
    doing: 'badge-brand',
    done: 'badge-success',
};

export const LETTER_TONE: Record<string, string> = {
    A: 'badge-success',
    'A-': 'badge-success',
    'B+': 'badge-brand',
    B: 'badge-brand',
    'B-': 'badge-info',
    'C+': 'badge-info',
    C: 'badge-warning',
    D: 'badge-danger',
    E: 'badge-danger',
};
