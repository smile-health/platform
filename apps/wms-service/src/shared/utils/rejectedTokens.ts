/**
 * Token yang baru saja ditolak SMILE BE (401) saat WMS memanggilnya atas nama user.
 *
 * Middleware authenticate mempercayai cache Redis selama EXPIRED_TOKEN detik, jadi
 * token yang sudah logout/expired di SMILE masih lolos ke controller. Di sana panggilan
 * ke SMILE BE gagal 401, lalu error-nya dibungkus ulang atau ditelan dan berakhir
 * sebagai 500. Dengan mencatat penolakan per token, res.error dan errorHandler bisa
 * mengembalikan 401 tanpa peduli bagaimana error itu dibawa naik.
 *
 * Disimpan in-memory: interceptor dan res.error untuk satu request selalu berjalan di
 * proses yang sama. Entri kedaluwarsa sendiri; token yang ditolak SMILE tidak akan
 * valid lagi, jadi TTL hanya menjaga Map ini tetap kecil.
 */

const REJECTED_TTL_MS = 60_000;

const rejectedTokens = new Map<string, number>();

export function markTokenRejectedUpstream(token: string): void {
    const now = Date.now();
    for (const [key, expiresAt] of rejectedTokens) {
        if (expiresAt <= now) rejectedTokens.delete(key);
    }
    rejectedTokens.set(token, now + REJECTED_TTL_MS);
}

export function isTokenRejectedUpstream(token: string | undefined): boolean {
    if (!token) return false;

    const expiresAt = rejectedTokens.get(token);
    if (expiresAt === undefined) return false;

    if (expiresAt <= Date.now()) {
        rejectedTokens.delete(token);
        return false;
    }
    return true;
}

export function getBearerToken(authHeader: unknown): string | undefined {
    if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) return undefined;
    return authHeader.split(' ')[1] || undefined;
}
