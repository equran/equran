import type {
    ApiResponse,
    Surat,
    SuratDetail,
    TafsirDetail,
    EQuranConfig
} from '../types';
import { Cache } from '../cache';

const DEFAULT_BASE_URL = 'https://equran.id/api/v2';
const DEFAULT_TIMEOUT = 30000;
const SDK_NAME = 'equran-sdk';
const SDK_VERSION = '1.0.0';

/**
 * Custom error class for API errors
 */
export class EQuranApiError extends Error {
    constructor(
        message: string,
        public statusCode?: number,
        public endpoint?: string
    ) {
        super(message);
        this.name = 'EQuranApiError';
    }
}

/**
 * Core API client for EQuran.id
 */
export class ApiClient {
    private baseUrl: string;
    private timeout: number;
    private cache: Cache;

    constructor(config: EQuranConfig = {}, cache: Cache) {
        this.baseUrl = config.baseUrl ?? DEFAULT_BASE_URL;
        this.timeout = config.timeout ?? DEFAULT_TIMEOUT;
        this.cache = cache;
    }

    /**
     * Internal fetch wrapper with timeout and error handling
     */
    private async fetch<T>(endpoint: string, cacheKey?: string): Promise<T> {
        // Check cache first
        if (cacheKey) {
            const cached = this.cache.get<T>(cacheKey);
            if (cached !== undefined) {
                return cached;
            }
        }

        const url = `${this.baseUrl}${endpoint}`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(url, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-SDK-Name': SDK_NAME,
                    'X-SDK-Version': SDK_VERSION,
                },
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new EQuranApiError(
                    `API request failed: ${response.statusText}`,
                    response.status,
                    endpoint
                );
            }

            const json: ApiResponse<T> = await response.json();

            if (json.code !== 200) {
                throw new EQuranApiError(
                    json.message || 'Unknown API error',
                    json.code,
                    endpoint
                );
            }

            // Cache the result
            if (cacheKey) {
                this.cache.set(cacheKey, json.data);
            }

            return json.data;
        } catch (error) {
            clearTimeout(timeoutId);

            if (error instanceof EQuranApiError) {
                throw error;
            }

            if (error instanceof Error) {
                if (error.name === 'AbortError') {
                    throw new EQuranApiError(
                        `Request timeout after ${this.timeout}ms`,
                        408,
                        endpoint
                    );
                }
                throw new EQuranApiError(error.message, undefined, endpoint);
            }

            throw new EQuranApiError('Unknown error occurred', undefined, endpoint);
        }
    }

    /**
     * Validate surah number (1-114)
     */
    private validateSuratNumber(nomor: number): void {
        if (!Number.isInteger(nomor) || nomor < 1 || nomor > 114) {
            throw new EQuranApiError(
                `Invalid surah number: ${nomor}. Must be between 1 and 114.`
            );
        }
    }

    /**
     * Fetch all surahs list
     */
    async fetchAllSurat(): Promise<Surat[]> {
        return this.fetch<Surat[]>('/surat', 'all_surat');
    }

    /**
     * Fetch single surah detail with all ayat
     */
    async fetchSurat(nomor: number): Promise<SuratDetail> {
        this.validateSuratNumber(nomor);
        return this.fetch<SuratDetail>(`/surat/${nomor}`, `surat_${nomor}`);
    }

    /**
     * Fetch tafsir for a surah
     */
    async fetchTafsir(nomor: number): Promise<TafsirDetail> {
        this.validateSuratNumber(nomor);
        return this.fetch<TafsirDetail>(`/tafsir/${nomor}`, `tafsir_${nomor}`);
    }

    /**
     * Get the cache instance
     */
    getCache(): Cache {
        return this.cache;
    }
}
