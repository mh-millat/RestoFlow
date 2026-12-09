"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.voidOrRefundOrderSchema = exports.createOrderSchema = void 0;
const client_1 = require("@prisma/client");
const zod_1 = require("zod");
exports.createOrderSchema = zod_1.z.object({
    tableId: zod_1.z.string().trim().optional().or(zod_1.z.literal("")),
    bookingId: zod_1.z.string().trim().optional().or(zod_1.z.literal("")),
    customerPhone: zod_1.z.string().trim().optional().or(zod_1.z.literal("")),
    items: zod_1.z
        .array(zod_1.z.object({
        menuItemId: zod_1.z.string().trim().min(1, "menuItemId is required"),
        quantity: zod_1.z.coerce.number().int().min(1, "Quantity must be at least 1"),
    }))
        .min(1, "At least one menu item is required"),
    payments: zod_1.z
        .array(zod_1.z.object({
        method: zod_1.z.nativeEnum(client_1.PaymentMethod),
        amount: zod_1.z.coerce.number().min(0, "Payment amount cannot be negative"),
    }))
        .min(1, "At least one payment entry is required"),
});
exports.voidOrRefundOrderSchema = zod_1.z.object({
    status: zod_1.z.enum([client_1.OrderStatus.VOIDED, client_1.OrderStatus.REFUNDED]),
    reason: zod_1.z
        .string()
        .trim()
        .min(3, "A reason (min 3 characters) is required for void/refund"),
});
//# sourceMappingURL=order.schema.js.map