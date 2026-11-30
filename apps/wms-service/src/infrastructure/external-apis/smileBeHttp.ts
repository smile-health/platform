import axios, { AxiosError } from 'axios';
import { UserTokenServiceImpl } from '../cache/repositories/UserCache';
import { DeleteUserToken } from '../../application/use-cases/DeleteUserToken';
import { getBearerToken, markTokenRejectedUpstream } from '../../shared/utils/rejectedTokens';

/**
 * Client axios untuk panggilan ke SMILE BE yang membawa token user.
 *
 * Kalau SMILE BE membalas 401, token itu sudah tidak valid di sana walaupun
 * authenticate masih meloloskannya dari cache. Interceptor ini mencatat
 * penolakannya (supaya res.error membalas 401, bukan 500) dan membuang cache
 * token/user info supaya request berikutnya divalidasi ulang. Error aslinya
 * tetap dilempar ulang apa adanya, jadi perilaku pemanggil tidak berubah.
 */
const smileBeHttp = axios.create();

smileBeHttp.interceptors.response.use(undefined, async (error: AxiosError) => {
    const token = getBearerToken(error.config?.headers?.Authorization);

    if (error.response?.status === 401 && token) {
        markTokenRejectedUpstream(token);

        try {
            const useCaseDelete = new DeleteUserToken(new UserTokenServiceImpl());
            await Promise.all([
                useCaseDelete.execute({ token }),
                useCaseDelete.executeUserInfo({ token }),
            ]);
        } catch (cacheError) {
            console.error(
                'Failed to invalidate token cache after SMILE BE 401:',
                cacheError instanceof Error ? cacheError.message : String(cacheError),
            );
        }
    }

    return Promise.reject(error);
});

export default smileBeHttp;
