"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.financeSummaryQuerySchema = exports.updateTenantSettingsSchema = void 0;
const zod_1 = require("zod");
exports.updateTenantSettingsSchema = zod_1.z.object({
    cutoffHour: zod_1.z.coerce.number().int().min(0).max(23).optional(),
    slogan: zod_1.z.string().trim().optional(),
    hqAddress: zod_1.z.string().trim().min(4).optional(),
});
exports.financeSummaryQuerySchema = zod_1.z.object({
    branchId: zod_1.z.string().trim().optional().or(zod_1.z.literal("")),
    period: zod_1.z.enum(["day", "week", "month"]).default("day"),
    date: zod_1.z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
        .optional()
        .or(zod_1.z.literal("")),
    cutoffHour: zod_1.z.coerce.number().int().min(0).max(23).optional(),
});
//# sourceMappingURL=finance.schema.js.map