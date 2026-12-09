import type { NextFunction, Request, Response } from "express";
import { type ZodTypeAny } from "zod";
export interface RequestValidationSchemas {
    body?: ZodTypeAny;
    query?: ZodTypeAny;
    params?: ZodTypeAny;
}
/**
 * Validates request body, query, and/or params against Zod schemas.
 * Accepts either a `{ body, query, params }` object or a single Zod schema for `req.body`.
 */
export declare function validate(schemaOrMap: ZodTypeAny | RequestValidationSchemas): (req: Request, _res: Response, next: NextFunction) => void;
//# sourceMappingURL=validate.middleware.d.ts.map