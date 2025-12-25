/**
 * Audio URL map for different Qari (reciters)
 * Key is the Qari ID (01-06)
 */
export interface AudioMap {
    '01': string; // Abdullah Al-Juhany
    '02': string; // Abdul Muhsin Al-Qasim
    '03': string; // Abdurrahman as-Sudais
    '04': string; // Ibrahim Al-Dossari
    '05': string; // Misyari Rasyid Al-Afasi
    '06': string; // Yasser Al-Dosari
}

/**
 * Qari (reciter) information
 */
export interface QariInfo {
    id: string;
    name: string;
    arabicName?: string;
}

/**
 * Navigation reference to adjacent surah
 */
export interface SuratNavigation {
    nomor: number;
    nama: string;
    namaLatin: string;
    jumlahAyat: number;
}

/**
 * Basic Surah information (from list endpoint)
 */
export interface Surat {
    nomor: number;
    nama: string;
    namaLatin: string;
    jumlahAyat: number;
    tempatTurun: 'Mekah' | 'Madinah';
    arti: string;
    deskripsi: string;
    audioFull: AudioMap;
}

/**
 * Single Ayat (verse) with all content
 */
export interface Ayat {
    nomorAyat: number;
    teksArab: string;
    teksLatin: string;
    teksIndonesia: string;
    audio: AudioMap;
}

/**
 * Full Surah detail with all ayat
 */
export interface SuratDetail extends Surat {
    ayat: Ayat[];
    suratSelanjutnya: SuratNavigation | false;
    suratSebelumnya: SuratNavigation | false;
}

/**
 * Single Tafsir entry for an ayat
 */
export interface TafsirAyat {
    ayat: number;
    teks: string;
}

/**
 * Full Tafsir for a surah
 */
export interface TafsirDetail extends Omit<Surat, 'deskripsi'> {
    deskripsi: string;
    tafsir: TafsirAyat[];
    suratSelanjutnya: SuratNavigation | false;
    suratSebelumnya: SuratNavigation | false;
}

/**
 * API Response wrapper
 */
export interface ApiResponse<T> {
    code: number;
    message: string;
    data: T;
}

/**
 * Cache configuration options
 */
export interface CacheOptions {
    /** Enable caching (default: true) */
    enabled?: boolean;
    /** Default TTL in milliseconds (default: 1 hour) */
    ttl?: number;
    /** Maximum cache entries (default: 200) */
    maxSize?: number;
}

/**
 * EQuran client configuration
 */
export interface EQuranConfig {
    /** Base URL for API (default: https://equran.id/api/v2) */
    baseUrl?: string;
    /** Cache configuration */
    cache?: CacheOptions;
    /** Request timeout in milliseconds (default: 30000) */
    timeout?: number;
}

/**
 * Cache statistics
 */
export interface CacheStats {
    hits: number;
    misses: number;
    size: number;
    hitRate: number;
}

/**
 * Combined Surah with Tafsir
 */
export interface SuratWithTafsir {
    surat: SuratDetail;
    tafsir: TafsirDetail;
}

/**
 * Random ayat result with surah context
 */
export interface RandomAyat {
    suratNomor: number;
    suratNama: string;
    suratNamaLatin: string;
    ayat: Ayat;
}

/**
 * Ayat range result
 */
export interface AyatRange {
    suratNomor: number;
    suratNama: string;
    suratNamaLatin: string;
    fromAyat: number;
    toAyat: number;
    ayat: Ayat[];
}
