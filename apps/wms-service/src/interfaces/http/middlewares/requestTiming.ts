import { Request, Response, NextFunction } from 'express';
import { perfEnabled } from '../../../shared/utils/perf';

const START = Symbol('perfStart');

/**
 * Durasi request dari sisi server, aktif hanya saat PERF_LOG=1.
 *
 * Dipasang paling awal di app.ts supaya ikut menghitung CORS, parsing body,
 * multer, dan i18n — bagian yang tidak terlihat kalau timer dipasang di dalam
 * use case. 'finish' menyala setelah byte terakhir masuk socket, jadi angkanya
 * paling dekat dengan time_total milik curl.
 */
export default (req: Request, res: Response, next: NextFunction) => {
    if (!perfEnabled()) return next();

    const startedAt = process.hrtime.bigint();
    (req as any)[START] = startedAt;

    const elapsed = () => Number(process.hrtime.bigint() - startedAt) / 1e6;

    // 'close' tanpa writableEnded berarti klien memutus sebelum response
    // selesai — kalau tidak dicatat, request seperti ini hilang tanpa jejak.
    res.on('close', () => {
        if (!res.writableEnded) {
            console.log(
                `[perf][http] ABORTED ${req.method} ${req.originalUrl} ${elapsed().toFixed(1)}ms`,
            );
        }
    });

    res.on('finish', () => {
        console.log(
            `[perf][http] ${req.method} ${req.originalUrl} ${res.statusCode} ${elapsed().toFixed(1)}ms`,
        );
    });

    next();
};

/**
 * Milidetik sejak request masuk. Dipakai di controller untuk memisahkan waktu
 * sebelum handler (terima body multipart, auth, rate limit, kompresi gambar)
 * dari waktu handler itu sendiri.
 */
export function msSinceRequestStart(req: Request): number | undefined {
    const startedAt = (req as any)[START] as bigint | undefined;
    if (startedAt === undefined) return undefined;
    return Number(process.hrtime.bigint() - startedAt) / 1e6;
}
