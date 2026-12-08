import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodTypeAny } from "zod";

export interface RequestValidationSchemas {
  body?: ZodTypeAny;
  query?: ZodTypeAny;
  params?: ZodTypeAny;
}

/**
 * Validates request body, query, and/or params against Zod schemas.
 * Accepts either a `{ body, query, params }` object or a single Zod schema for `req.body`.
 */
export function validate(schemaOrMap: ZodTypeAny | RequestValidationSchemas) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const isMap =
        typeof schemaOrMap === "object" &&
        schemaOrMap !== null &&
        !("_def" in schemaOrMap);

      if (isMap) {
        const schemas = schemaOrMap as RequestValidationSchemas;
        if (schemas.params) {
          req.params = schemas.params.parse(req.params);
        }
        if (schemas.query) {
          req.query = schemas.query.parse(req.query);
        }
        if (schemas.body) {
          req.body = schemas.body.parse(req.body);
        }
      } else {
        req.body = (schemaOrMap as ZodTypeAny).parse(req.body);
      }

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(err);
        return;
      }
      next(err);
    }
  };
}
