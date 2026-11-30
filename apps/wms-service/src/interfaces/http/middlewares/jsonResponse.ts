import { NextFunction, Request, Response } from 'express';
import {
    ErrorResponseOptions,
    FailedResponseOptions,
    SuccessOptions,
} from '../../../shared/types/express';
import { getBearerToken, isTokenRejectedUpstream } from '../../../shared/utils/rejectedTokens';
const enum Status {
    success = 'success',
    fail = 'fail',
    error = 'error',
}

type jsonResponseData = {
    status: keyof typeof Status;
    data?: any;
    message?: string | unknown;
};

export default (req: Request, res: Response, next: NextFunction) => {
    res.success = (data: any, option?: SuccessOptions) => {
        const resObj: jsonResponseData & Record<string, any> = {
            status: Status.success,
            data,
        };
        if (option?.pagination) {
            resObj[option.paginationKey ?? 'pagination'] = option.pagination;
        }
        if (option && option.statusCode) {
            return res.status(option.statusCode).json(resObj);
        }
        return res.status(200).json(resObj);
    };

    res.fail = (data: any, option?: FailedResponseOptions) => {
        const resObj: jsonResponseData = {
            status: Status.fail,
            data,
        };
        if (option) {
            if (option.isValidationError) {
                return res.status(422).json(resObj);
            } else if (option.isNotFoundError) {
                return res.status(404).json(resObj);
            } else if (option.isUnauthorizedError) {
                return res.status(401).json(resObj);
            } else if (option.isForbiddenError) {
                return res.status(403).json(resObj);
            } else if (option.isRateLimitError) {
                return res.status(429).json(resObj);
            } else if (option.statusCode) {
                return res.status(option.statusCode).json(resObj);
            }
        }
        return res.status(400).json(resObj);
    };

    res.error = (error: Error | string | unknown, option?: ErrorResponseOptions) => {
        const resObj: jsonResponseData = {
            status: Status.error,
            message: error instanceof Error ? error.message : error,
        };
        console.error(error);
        // SMILE BE sudah menolak token request ini (lihat smileBeHttp), jadi error
        // server di sini sebenarnya akibat token tidak valid, bukan bug WMS.
        if (
            (option?.statusCode ?? 500) >= 500 &&
            isTokenRejectedUpstream(getBearerToken(req.headers.authorization))
        ) {
            return res.fail('Invalid or expired token', { isUnauthorizedError: true });
        }
        if (option?.statusCode) {
            return res.status(option.statusCode).json(resObj);
        }
        return res.status(500).json(resObj);
    };

    next();
};
