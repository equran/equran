import type {
    Surat,
    SuratDetail,
    TafsirDetail,
    TafsirAyat,
    Ayat,
    QariInfo,
    EQuranConfig,
    CacheStats,
    SuratWithTafsir,
    RandomAyat,
    AyatRange,
    AudioMap,
} from './types';
import { Cache } from './cache';
import { ApiClient, EQuranApiError } from './core/api';
import {
    QARI_LIST,
    normalizeQariId,
    matchesSearch,
    randomInt,
    validateAyatNumber,
    validateAyatRange,
} from './utils';

// Re-export types
export type {
    Surat,
    SuratDetail,
    TafsirDetail,
    TafsirAyat,
    Ayat,
    QariInfo,
    EQuranConfig,
    CacheStats,
    SuratWithTafsir,
    RandomAyat,
    AyatRange,
    AudioMap,
};

// Re-export utilities
export { EQuranApiError };

/**
 * EQuran - TypeScript wrapper for EQuran.id API
 *
 * @example
 * ```typescript
 * import { EQuran } from 'equran';
 *
 * const quran = new EQuran();
 *
 * // Get all surahs
 * const surahs = await quran.getAllSurat();
 *
 * // Get specific surah with verses
 * const alFatihah = await quran.getSurat(1);
 *
 * // Get tafsir
 * const tafsir = await quran.getTafsir(1);
 * ```
 */
export class EQuran {
    private api: ApiClient;
    private cache: Cache;

    constructor(config: EQuranConfig = {}) {
        this.cache = new Cache(config.cache);
        this.api = new ApiClient(config, this.cache);
    }

    // ============================================
    // CORE FUNCTIONS
    // ============================================

    /**
     * Get list of all 114 surahs
     *
     * @returns Array of all surahs with basic info
     *
     * @example
     * ```typescript
     * const surahs = await quran.getAllSurat();
     * console.log(surahs[0].namaLatin); // "Al-Fatihah"
     * ```
     */
    async getAllSurat(): Promise<Surat[]> {
        return this.api.fetchAllSurat();
    }

    /**
     * Get complete surah with all ayat (verses)
     *
     * @param nomor - Surah number (1-114)
     * @returns Full surah detail with all verses
     *
     * @example
     * ```typescript
     * const surah = await quran.getSurat(36); // Ya-Sin
     * console.log(surah.ayat.length); // 83
     * ```
     */
    async getSurat(nomor: number): Promise<SuratDetail> {
        return this.api.fetchSurat(nomor);
    }

    /**
     * Get tafsir (interpretation) for a surah
     *
     * @param nomor - Surah number (1-114)
     * @returns Full tafsir for the surah
     *
     * @example
     * ```typescript
     * const tafsir = await quran.getTafsir(1);
     * console.log(tafsir.tafsir[0].teks); // Tafsir for ayat 1
     * ```
     */
    async getTafsir(nomor: number): Promise<TafsirDetail> {
        return this.api.fetchTafsir(nomor);
    }

    // ============================================
    // HELPER FUNCTIONS
    // ============================================

    /**
     * Get a single ayat (verse) from a surah
     *
     * @param suratNomor - Surah number (1-114)
     * @param ayatNomor - Ayat number
     * @returns Single ayat with all content
     *
     * @example
     * ```typescript
     * const ayatKursi = await quran.getAyat(2, 255);
     * console.log(ayatKursi.teksArab);
     * ```
     */
    async getAyat(suratNomor: number, ayatNomor: number): Promise<Ayat> {
        const surat = await this.api.fetchSurat(suratNomor);
        validateAyatNumber(ayatNomor, surat.jumlahAyat, suratNomor);

        const ayat = surat.ayat.find((a) => a.nomorAyat === ayatNomor);
        if (!ayat) {
            throw new EQuranApiError(
                `Ayat ${ayatNomor} not found in Surah ${suratNomor}`
            );
        }

        return ayat;
    }

    /**
     * Get a range of ayat from a surah
     *
     * @param suratNomor - Surah number (1-114)
     * @param from - Starting ayat number
     * @param to - Ending ayat number
     * @returns Object with surah info and array of ayat
     *
     * @example
     * ```typescript
     * const range = await quran.getAyatRange(2, 1, 5);
     * console.log(range.ayat.length); // 5
     * ```
     */
    async getAyatRange(
        suratNomor: number,
        from: number,
        to: number
    ): Promise<AyatRange> {
        const surat = await this.api.fetchSurat(suratNomor);
        validateAyatRange(from, to, surat.jumlahAyat, suratNomor);

        const ayat = surat.ayat.filter(
            (a) => a.nomorAyat >= from && a.nomorAyat <= to
        );

        return {
            suratNomor: surat.nomor,
            suratNama: surat.nama,
            suratNamaLatin: surat.namaLatin,
            fromAyat: from,
            toAyat: to,
            ayat,
        };
    }

    /**
     * Find surah by its Latin name
     *
     * @param name - Latin name (e.g., "Al-Fatihah", "Yasin")
     * @returns Matching surah or null
     *
     * @example
     * ```typescript
     * const surah = await quran.getSuratByName("Yasin");
     * console.log(surah?.nomor); // 36
     * ```
     */
    async getSuratByName(name: string): Promise<Surat | null> {
        const allSurat = await this.api.fetchAllSurat();
        return (
            allSurat.find((s) => matchesSearch(s.namaLatin, name)) ?? null
        );
    }

    /**
     * Search surahs by keyword (searches name, Latin name, and meaning)
     *
     * @param keyword - Search keyword
     * @returns Array of matching surahs
     *
     * @example
     * ```typescript
     * const results = await quran.searchSurat("sapi");
     * console.log(results[0].namaLatin); // "Al-Baqarah"
     * ```
     */
    async searchSurat(keyword: string): Promise<Surat[]> {
        const allSurat = await this.api.fetchAllSurat();
        return allSurat.filter(
            (s) =>
                matchesSearch(s.nama, keyword) ||
                matchesSearch(s.namaLatin, keyword) ||
                matchesSearch(s.arti, keyword)
        );
    }

    /**
     * Get all Makkiyah surahs (revealed in Mecca)
     *
     * @returns Array of Makkiyah surahs
     *
     * @example
     * ```typescript
     * const makkiyah = await quran.getMakkiyahSurat();
     * console.log(makkiyah.length); // 86 surahs
     * ```
     */
    async getMakkiyahSurat(): Promise<Surat[]> {
        const allSurat = await this.api.fetchAllSurat();
        return allSurat.filter((s) => s.tempatTurun === 'Mekah');
    }

    /**
     * Get all Madaniyah surahs (revealed in Medina)
     *
     * @returns Array of Madaniyah surahs
     *
     * @example
     * ```typescript
     * const madaniyah = await quran.getMadaniyahSurat();
     * console.log(madaniyah.length); // 28 surahs
     * ```
     */
    async getMadaniyahSurat(): Promise<Surat[]> {
        const allSurat = await this.api.fetchAllSurat();
        return allSurat.filter((s) => s.tempatTurun === 'Madinah');
    }

    // ============================================
    // AUDIO FUNCTIONS
    // ============================================

    /**
     * Get full surah audio URL
     *
     * @param suratNomor - Surah number (1-114)
     * @param qariId - Optional Qari ID (01-06, default: 05 Misyari)
     * @returns Audio URL for full surah
     *
     * @example
     * ```typescript
     * const audioUrl = await quran.getAudioFull(36, '05');
     * // "https://cdn.equran.id/audio-full/Misyari-Rasyid-Al-Afasi/036.mp3"
     * ```
     */
    async getAudioFull(
        suratNomor: number,
        qariId?: string | number
    ): Promise<string> {
        const surat = await this.api.fetchSurat(suratNomor);
        const normalizedId = normalizeQariId(qariId);
        return surat.audioFull[normalizedId as keyof AudioMap];
    }

    /**
     * Get audio URL for a specific ayat
     *
     * @param suratNomor - Surah number (1-114)
     * @param ayatNomor - Ayat number
     * @param qariId - Optional Qari ID (01-06, default: 05 Misyari)
     * @returns Audio URL for the ayat
     *
     * @example
     * ```typescript
     * const audioUrl = await quran.getAudioAyat(2, 255, '03');
     * // Returns Ayat Kursi recited by Sudais
     * ```
     */
    async getAudioAyat(
        suratNomor: number,
        ayatNomor: number,
        qariId?: string | number
    ): Promise<string> {
        const ayat = await this.getAyat(suratNomor, ayatNomor);
        const normalizedId = normalizeQariId(qariId);
        return ayat.audio[normalizedId as keyof AudioMap];
    }

    /**
     * Get list of available Qari (reciters)
     *
     * @returns Array of Qari info
     *
     * @example
     * ```typescript
     * const qariList = quran.getQariList();
     * qariList.forEach(q => console.log(q.name));
     * ```
     */
    getQariList(): QariInfo[] {
        return QARI_LIST;
    }

    // ============================================
    // UTILITY FUNCTIONS
    // ============================================

    /**
     * Get tafsir for a specific ayat
     *
     * @param suratNomor - Surah number (1-114)
     * @param ayatNomor - Ayat number
     * @returns Tafsir text for the ayat
     *
     * @example
     * ```typescript
     * const tafsir = await quran.getTafsirAyat(1, 1);
     * console.log(tafsir.teks); // Full tafsir text
     * ```
     */
    async getTafsirAyat(
        suratNomor: number,
        ayatNomor: number
    ): Promise<TafsirAyat> {
        const tafsir = await this.api.fetchTafsir(suratNomor);

        const tafsirAyat = tafsir.tafsir.find((t) => t.ayat === ayatNomor);
        if (!tafsirAyat) {
            throw new EQuranApiError(
                `Tafsir for ayat ${ayatNomor} not found in Surah ${suratNomor}`
            );
        }

        return tafsirAyat;
    }

    /**
     * Get a random ayat from the Quran
     *
     * @returns Random ayat with surah context
     *
     * @example
     * ```typescript
     * const random = await quran.getRandomAyat();
     * console.log(`${random.suratNamaLatin}:${random.ayat.nomorAyat}`);
     * console.log(random.ayat.teksIndonesia);
     * ```
     */
    async getRandomAyat(): Promise<RandomAyat> {
        const allSurat = await this.api.fetchAllSurat();
        const randomSurat = allSurat[randomInt(0, allSurat.length - 1)];
        const surat = await this.api.fetchSurat(randomSurat.nomor);
        const randomAyatIndex = randomInt(0, surat.ayat.length - 1);

        return {
            suratNomor: surat.nomor,
            suratNama: surat.nama,
            suratNamaLatin: surat.namaLatin,
            ayat: surat.ayat[randomAyatIndex],
        };
    }

    /**
     * Get surah info without ayat (lighter response)
     *
     * @param nomor - Surah number (1-114)
     * @returns Basic surah info
     *
     * @example
     * ```typescript
     * const info = await quran.getSuratInfo(36);
     * console.log(info.jumlahAyat); // 83
     * ```
     */
    async getSuratInfo(nomor: number): Promise<Surat> {
        const allSurat = await this.api.fetchAllSurat();
        const surat = allSurat.find((s) => s.nomor === nomor);

        if (!surat) {
            throw new EQuranApiError(
                `Surah ${nomor} not found. Must be between 1 and 114.`
            );
        }

        return surat;
    }

    /**
     * Get the next surah
     *
     * @param currentNomor - Current surah number (1-113)
     * @returns Next surah detail, or null if at the end
     *
     * @example
     * ```typescript
     * const next = await quran.getNextSurat(1);
     * console.log(next?.namaLatin); // "Al-Baqarah"
     * ```
     */
    async getNextSurat(currentNomor: number): Promise<SuratDetail | null> {
        if (currentNomor >= 114) return null;
        return this.api.fetchSurat(currentNomor + 1);
    }

    /**
     * Get the previous surah
     *
     * @param currentNomor - Current surah number (2-114)
     * @returns Previous surah detail, or null if at the beginning
     *
     * @example
     * ```typescript
     * const prev = await quran.getPrevSurat(2);
     * console.log(prev?.namaLatin); // "Al-Fatihah"
     * ```
     */
    async getPrevSurat(currentNomor: number): Promise<SuratDetail | null> {
        if (currentNomor <= 1) return null;
        return this.api.fetchSurat(currentNomor - 1);
    }

    // ============================================
    // ADVANCED FUNCTIONS
    // ============================================

    /**
     * Get surah with its tafsir in a single call
     *
     * @param nomor - Surah number (1-114)
     * @returns Combined surah and tafsir data
     *
     * @example
     * ```typescript
     * const { surat, tafsir } = await quran.getSuratWithTafsir(1);
     * ```
     */
    async getSuratWithTafsir(nomor: number): Promise<SuratWithTafsir> {
        const [surat, tafsir] = await Promise.all([
            this.api.fetchSurat(nomor),
            this.api.fetchTafsir(nomor),
        ]);

        return { surat, tafsir };
    }

    /**
     * Get multiple surahs in a single call
     *
     * @param nomorList - Array of surah numbers
     * @returns Array of surah details
     *
     * @example
     * ```typescript
     * const surahs = await quran.bulkGetSurat([1, 36, 67, 78]);
     * ```
     */
    async bulkGetSurat(nomorList: number[]): Promise<SuratDetail[]> {
        const promises = nomorList.map((n) => this.api.fetchSurat(n));
        return Promise.all(promises);
    }

    // ============================================
    // CACHE MANAGEMENT
    // ============================================

    /**
     * Clear all cached data
     *
     * @example
     * ```typescript
     * quran.clearCache();
     * ```
     */
    clearCache(): void {
        this.cache.clear();
    }

    /**
     * Get cache statistics
     *
     * @returns Cache stats including hit rate
     *
     * @example
     * ```typescript
     * const stats = quran.getCacheStats();
     * console.log(`Hit rate: ${(stats.hitRate * 100).toFixed(1)}%`);
     * ```
     */
    getCacheStats(): CacheStats {
        return this.cache.getStats();
    }

    /**
     * Prune expired cache entries
     *
     * @returns Number of entries removed
     */
    pruneCache(): number {
        return this.cache.prune();
    }
}

// Default export
export default EQuran;
