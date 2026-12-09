"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateBookingStatusSchema = exports.createBookingSchema = exports.updateTableSchema = exports.createTableSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.createTableSchema = zod_1.z.object({
    code: zod_1.z.string().trim().min(1, "Table code is required (e.g. T-01)"),
    capacity: zod_1.z.coerce.number().int().min(1, "Capacity must be at least 1"),
});
exports.updateTableSchema = zod_1.z.object({
    code: zod_1.z.string().trim().min(1, "Table code is required").optional(),
    capacity: zod_1.z.coerce
        .number()
        .int()
        .min(1, "Capacity must be at least 1")
        .optional(),
});
exports.createBookingSchema = zod_1.z
    .object({
    tableId: zod_1.z.string().trim().min(1, "Table selection is required"),
    customerName: zod_1.z.string().trim().min(2, "Customer name is required"),
    customerPhone: zod_1.z.string().trim().min(5, "Customer phone is required"),
    startAt: zod_1.z.string().datetime({ offset: true }).or(zod_1.z.string().min(1)),
    endAt: zod_1.z
        .string()
        .datetime({ offset: true })
        .or(zod_1.z.string().min(1))
        .optional()
        .or(zod_1.z.literal("")),
    feeAmount: zod_1.z.coerce.number().positive().optional(),
    feeType: zod_1.z.nativeEnum(client_1.FeeType).optional(),
})
    .superRefine((data, ctx) => {
    const start = new Date(data.startAt);
    if (Number.isNaN(start.getTime())) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ["startAt"],
            message: "Valid startAt date/time is required",
        });
    }
    if (data.endAt) {
        const end = new Date(data.endAt);
        if (Number.isNaN(end.getTime())) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ["endAt"],
                message: "Valid endAt date/time is required",
            });
        }
        else if (!Number.isNaN(start.getTime()) && end <= start) {
            ctx.addIssue({
                code: zod_1.z.ZodIssueCode.custom,
                path: ["endAt"],
                message: "endAt must be after startAt",
            });
        }
    }
    if (data.feeAmount !== undefined && data.feeAmount > 0 && !data.feeType) {
        ctx.addIssue({
            code: zod_1.z.ZodIssueCode.custom,
            path: ["feeType"],
            message: "feeType (ADVANCE or CHARGE) is required when feeAmount is set",
        });
    }
});
exports.updateBookingStatusSchema = zod_1.z.object({
    status: zod_1.z.enum([
        client_1.BookingStatus.SEATED,
        client_1.BookingStatus.COMPLETED,
        client_1.BookingStatus.CANCELLED,
    ]),
});
//# sourceMappingURL=tableBooking.schema.js.map