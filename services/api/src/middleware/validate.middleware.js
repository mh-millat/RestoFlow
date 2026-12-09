"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const zod_1 = require("zod");
/**
 * Validates request body, query, and/or params against Zod schemas.
 * Accepts either a `{ body, query, params }` object or a single Zod schema for `req.body`.
 */
function validate(schemaOrMap) {
    return (req, _res, next) => {
        try {
            const isMap = typeof schemaOrMap === "object" &&
                schemaOrMap !== null &&
                !("_def" in schemaOrMap);
            if (isMap) {
                const schemas = schemaOrMap;
                if (schemas.params) {
                    req.params = schemas.params.parse(req.params);
                }
                if (schemas.query) {
                    req.query = schemas.query.parse(req.query);
                }
                if (schemas.body) {
                    req.body = schemas.body.parse(req.body);
                }
            }
            else {
                req.body = schemaOrMap.parse(req.body);
            }
            next();
        }
        catch (err) {
            if (err instanceof zod_1.ZodError) {
                next(err);
                return;
            }
            next(err);
        }
    };
}
//# sourceMappingURL=validate.middleware.js.map