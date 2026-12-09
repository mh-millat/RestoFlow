"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createTenantAdminSchema = exports.createTenantSchema = void 0;
const zod_1 = require("zod");
exports.createTenantSchema = zod_1.z.object({
    logo: zod_1.z.string().trim().url("Valid logo URL is required"),
    name: zod_1.z.string().trim().min(2, "Restaurant name is required"),
    hqAddress: zod_1.z.string().trim().min(4, "HQ address is required"),
    subdomain: zod_1.z
        .string()
        .trim()
        .toLowerCase()
        .min(3, "Subdomain is required")
        .regex(/^[a-z0-9.-]+$/, "Subdomain may only contain lowercase letters, numbers, dots, and hyphens"),
    slogan: zod_1.z.string().trim().optional(),
    cutoffHour: zod_1.z.coerce.number().int().min(0).max(23).default(4),
});
exports.createTenantAdminSchema = zod_1.z.object({
    email: zod_1.z.string().trim().email("Valid email address is required").toLowerCase(),
    password: zod_1.z
        .string()
        .min(6, "Password must be at least 6 characters long"),
});
//# sourceMappingURL=tenant.schema.js.map