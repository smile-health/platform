/**
 * Instrumentasi latensi ringan, dimatikan kecuali PERF_LOG=1.
 *
 * Sengaja tidak memakai NODE_ENV: .env memakai NODE_ENV=local, sementara
 * pengecekan yang sudah ada di kode ini membandingkan dengan 'development',
 * jadi menumpang ke sana berarti log ini ikut mati di lokal — persis tempat
 * pengukuran ini dibutuhkan.
 */

const enabled = (): boolean => process.env.PERF_LOG === '1';

export interface PerfScope {
    /** Catat jarak waktu sejak mark sebelumnya, plus total sejak scope dibuat. */
    mark(label: string, extra?: string): void;
    /** Total milidetik sejak scope dibuat. */
    total(): number;
}

export function perfScope(scope: string, context?: string): PerfScope {
    const startedAt = Date.now();
    let previous = startedAt;

    return {
        mark(label: string, extra?: string) {
            const now = Date.now();
            if (enabled()) {
                const parts = [
                    `[perf][${scope}] ${label} ${now - previous}ms`,
                    `(total ${now - startedAt}ms)`,
                ];
                if (context) parts.push(context);
                if (extra) parts.push(extra);
                console.log(parts.join(' '));
            }
            previous = now;
        },
        total: () => Date.now() - startedAt,
    };
}

export const perfEnabled = enabled;
