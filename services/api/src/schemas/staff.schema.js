"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateStaffSchema = exports.createStaffSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.createStaffSchema = zod_1.z
    .object({
    branchId: zod_1.z.string().trim().min(1, "Branch is required"),
    type: zod_1.z.nativeEnum(client_1.StaffType),
    avatarUrl: zod_1.z.string().trim().url().optional().or(zod_1.z.literal("")),
    name: zod_1.z.string().trim().min(2, "Full name is required"),
    phone: zod_1.z.string().trim().min(5, "Phone number is required"),
    homeAddress: zod_1.z.string().trim().optional(),
    designation: zod_1.z.string().trim().optional(),
    notes: zod_1.z.string().trim().optional(),
    email: zod_1.z
        .string()
        .trim()
        .email("Valid email address is required")
        .toLowerCase()
        .optional()
        .or(zod_1.z.literal("")),
    password: zod_1.z.string().optional(),
})
    .superRefine((data, ctx) => {
    if (data.type === client_1.StaffType.COUNTER) {
        if (!data.email) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ["email"],
                message: "Email is required for COUNTER staff",
            });
        }
        if (!data.password || data.password.length < 6) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ["password"],
                message: "Password (min 6 characters) is required for COUNTER staff",
            });
        }
    }
});
exports.updateStaffSchema = zod_1.z.object({
    branchId: zod_1.z.string().trim().min(1).optional(),
    type: zod_1.z.nativeEnum(client_1.StaffType).optional(),
    avatarUrl: zod_1.z.string().trim().url().optional().or(zod_1.z.literal("")),
    name: zod_1.z.string().trim().min(2, "Full name is required").optional(),
    phone: zod_1.z.string().trim().min(5, "Phone number is required").optional(),
    homeAddress: zod_1.z.string().trim().optional(),
    designation: zod_1.z.string().trim().optional(),
    notes: zod_1.z.string().trim().optional(),
    isActive: zod_1.z.boolean().optional(),
    email: zod_1.z
        .string()
        .trim()
        .email("Valid email address is required")
        .toLowerCase()
        .optional()
        .or(zod_1.z.literal("")),
    password: zod_1.z
        .string()
        .min(6, "Password must be at least 6 characters")
        .optional()
        .or(zod_1.z.literal("")),
});
//# sourceMappingURL=staff.schema.js.map