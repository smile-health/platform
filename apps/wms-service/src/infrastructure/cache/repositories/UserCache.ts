import { UserTokenService } from '../../../domain/services/UserTokenService';
import redis from '../redis.client';
import { UserInfo } from '../../../shared/types/userInfo';

export class UserTokenServiceImpl implements UserTokenService {
    async cacheUserInfo(token: string, userInfo: UserInfo, ttl: number): Promise<boolean> {
        try {
            const TOKEN_PREFIX = token.split('.')[1];

            const cacheKey = `user:${TOKEN_PREFIX}`;

            const result = await redis.set(cacheKey, JSON.stringify(userInfo), 'EX', ttl);

            return result === 'OK';
        } catch (error) {
            console.error(
                'Redis cache error:',
                error instanceof Error ? error.message : String(error),
            );
            throw error;
        }
    }
    async getUserInfoByToken(token: string): Promise<UserInfo | null> {
        try {
            const TOKEN_PREFIX = token.split('.')[1];

            const cacheKey = `user:${TOKEN_PREFIX}`;

            // Dulu ada redis.keys(cacheKey) di sini sebelum get. Polanya tidak
            // punya wildcard, jadi KEYS cuma dipakai sebagai cek keberadaan —
            // padahal KEYS memindai seluruh keyspace dan memblokir Redis yang
            // single-thread selama pemindaian. GET sudah mengembalikan null
            // untuk key yang tidak ada, jadi hasilnya sama persis.
            const userInfoJson = await redis.get(cacheKey);

            return userInfoJson ? JSON.parse(userInfoJson) : null;
        } catch (error) {
            console.error(
                'Redis getUserId error:',
                error instanceof Error ? error.message : String(error),
            );
            throw error;
        }
    }

    async invalidateUserInfo(token: string): Promise<boolean> {
        try {
            const TOKEN_PREFIX = token.split('.')[1];

            // Sama seperti getUserInfoByToken: KEYS di sini hanya memindai
            // keyspace untuk mencari satu key yang namanya sudah diketahui.
            // DEL mengembalikan 0 kalau key-nya tidak ada, yang memetakan persis
            // ke cabang 'keys.length === 0 -> false' yang lama.
            const deletedCount = await redis.del(`user:${TOKEN_PREFIX}`);

            return deletedCount > 0;
        } catch (error) {
            console.error(
                'Redis Userid invalidation error:',
                error instanceof Error ? error.message : String(error),
            );
            throw error;
        }
    }
    async cacheToken(token: string, ttl: number, userType: string): Promise<boolean> {
        const key = `token:${token}`;
        const result = await redis.set(key, 'valid', 'EX', ttl);
        return result === 'OK';
    }
    async verifyToken(token: string): Promise<boolean> {
        const result = await redis.get(`token:${token}`);
        return result === 'valid';
    }
    async invalidateToken(token: string): Promise<boolean> {
        await redis.del(`token:${token}`);

        const ttl = await redis.ttl(`token:${token}`);

        if (ttl > 0) {
            const result = await redis.set(`blacklist:${token}`, 'invalid', 'EX', ttl);
            return result === 'OK';
        }
        return true;
    }
    async getTokenTTL(token: string): Promise<number> {
        try {
            return await redis.ttl(`token:${token}`);
        } catch (error) {
            console.error(
                'Redis TTL check error:',
                error instanceof Error ? error.message : String(error),
            );
            return -2;
        }
    }
}
