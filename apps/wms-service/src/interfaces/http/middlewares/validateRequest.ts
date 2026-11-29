import { ZodType } from 'zod';
import { NextFunction, Request, RequestHandler, Response } from 'express';
import { toValidationIssues } from '../../../shared/utils/zodIssueCompat';

export const validateRequest = (schema: ZodType<{ body?: unknown }>): RequestHandler => {
    return (req: Request, res: Response, next: NextFunction) => {
        try {
            const result = schema.safeParse({
                body: req.body,
                query: req.query,
                params: req.params,
            }, { reportInput: true }); // input dipakai untuk `received`, lalu dibuang di toValidationIssues

            if (!result.success) {
                const errors = toValidationIssues(result.error.issues);
                res.fail(errors, {
                    isValidationError: true,
                });
                return;
            }

            req.body = result.data.body;

            next();
        } catch (error) {
            console.error('Error in validating request:', error);
            if (error instanceof Error) {
                res.error(error);
            } else {
                res.error(req.t("common.server-error"));
            }
        }
    };
};
