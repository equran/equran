import type { QariInfo } from '../types';

/**
 * List of available Qari (reciters)
 */
export const QARI_LIST: QariInfo[] = [
    { id: '01', name: 'Abdullah Al-Juhany', arabicName: 'عبد الله الجهني' },
    { id: '02', name: 'Abdul Muhsin Al-Qasim', arabicName: 'عبد المحسن القاسم' },
    { id: '03', name: 'Abdurrahman as-Sudais', arabicName: 'عبد الرحمن السديس' },
    { id: '04', name: 'Ibrahim Al-Dossari', arabicName: 'إبراهيم الدوسري' },
    { id: '05', name: 'Misyari Rasyid Al-Afasi', arabicName: 'مشاري راشد العفاسي' },
    { id: '06', name: 'Yasser Al-Dosari', arabicName: 'ياسر الدوسري' },
];

/**
 * Normalize Qari ID to valid format
 */
export function normalizeQariId(qariId?: string | number): string {
    if (!qariId) return '05'; // Default to Misyari

    const id = String(qariId).padStart(2, '0');
    const validIds = QARI_LIST.map(q => q.id);

    if (!validIds.includes(id)) {
        throw new Error(`Invalid Qari ID: ${qariId}. Valid IDs are: ${validIds.join(', ')}`);
    }

    return id as '01' | '02' | '03' | '04' | '05' | '06';
}

/**
 * Normalize text for search (case-insensitive, remove diacritics)
 */
export function normalizeSearchText(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
        .replace(/[''`]/g, "'") // Normalize apostrophes
        .trim();
}

/**
 * Check if text matches search query
 */
export function matchesSearch(text: string, query: string): boolean {
    const normalizedText = normalizeSearchText(text);
    const normalizedQuery = normalizeSearchText(query);
    return normalizedText.includes(normalizedQuery);
}

/**
 * Get random integer between min and max (inclusive)
 */
export function randomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Strip HTML tags from text
 */
export function stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '');
}

/**
 * Validate ayat number for a specific surah
 */
export function validateAyatNumber(
    ayatNumber: number,
    maxAyat: number,
    suratNomor: number
): void {
    if (!Number.isInteger(ayatNumber) || ayatNumber < 1 || ayatNumber > maxAyat) {
        throw new Error(
            `Invalid ayat number: ${ayatNumber} for Surah ${suratNomor}. ` +
            `Must be between 1 and ${maxAyat}.`
        );
    }
}

/**
 * Validate ayat range
 */
export function validateAyatRange(
    from: number,
    to: number,
    maxAyat: number,
    suratNomor: number
): void {
    validateAyatNumber(from, maxAyat, suratNomor);
    validateAyatNumber(to, maxAyat, suratNomor);

    if (from > to) {
        throw new Error(
            `Invalid ayat range: ${from}-${to}. 'from' must be less than or equal to 'to'.`
        );
    }
}
