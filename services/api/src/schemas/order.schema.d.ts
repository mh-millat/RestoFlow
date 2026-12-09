import { z } from "zod";
export declare const createOrderSchema: z.ZodObject<{
    tableId: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    bookingId: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    customerPhone: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    items: z.ZodArray<z.ZodObject<{
        menuItemId: z.ZodString;
        quantity: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        menuItemId: string;
        quantity: number;
    }, {
        menuItemId: string;
        quantity: number;
    }>, "many">;
    payments: z.ZodArray<z.ZodObject<{
        method: z.ZodNativeEnum<{
            CASH: "CASH";
            BKASH: "BKASH";
            NAGAD: "NAGAD";
            CARD: "CARD";
        }>;
        amount: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        method: "CASH" | "BKASH" | "NAGAD" | "CARD";
        amount: number;
    }, {
        method: "CASH" | "BKASH" | "NAGAD" | "CARD";
        amount: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    items: {
        menuItemId: string;
        quantity: number;
    }[];
    payments: {
        method: "CASH" | "BKASH" | "NAGAD" | "CARD";
        amount: number;
    }[];
    customerPhone?: string | undefined;
    tableId?: string | undefined;
    bookingId?: string | undefined;
}, {
    items: {
        menuItemId: string;
        quantity: number;
    }[];
    payments: {
        method: "CASH" | "BKASH" | "NAGAD" | "CARD";
        amount: number;
    }[];
    customerPhone?: string | undefined;
    tableId?: string | undefined;
    bookingId?: string | undefined;
}>;
export declare const voidOrRefundOrderSchema: z.ZodObject<{
    status: z.ZodEnum<["VOIDED", "REFUNDED"]>;
    reason: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "VOIDED" | "REFUNDED";
    reason: string;
}, {
    status: "VOIDED" | "REFUNDED";
    reason: string;
}>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type VoidOrRefundOrderInput = z.infer<typeof voidOrRefundOrderSchema>;
//# sourceMappingURL=order.schema.d.ts.map