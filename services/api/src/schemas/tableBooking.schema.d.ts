import { z } from "zod";
export declare const createTableSchema: z.ZodObject<{
    code: z.ZodString;
    capacity: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    code: string;
    capacity: number;
}, {
    code: string;
    capacity: number;
}>;
export declare const updateTableSchema: z.ZodObject<{
    code: z.ZodOptional<z.ZodString>;
    capacity: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    code?: string | undefined;
    capacity?: number | undefined;
}, {
    code?: string | undefined;
    capacity?: number | undefined;
}>;
export declare const createBookingSchema: z.ZodEffects<z.ZodObject<{
    tableId: z.ZodString;
    customerName: z.ZodString;
    customerPhone: z.ZodString;
    startAt: z.ZodUnion<[z.ZodString, z.ZodString]>;
    endAt: z.ZodUnion<[z.ZodOptional<z.ZodUnion<[z.ZodString, z.ZodString]>>, z.ZodLiteral<"">]>;
    feeAmount: z.ZodOptional<z.ZodNumber>;
    feeType: z.ZodOptional<z.ZodNativeEnum<{
        ADVANCE: "ADVANCE";
        CHARGE: "CHARGE";
    }>>;
}, "strip", z.ZodTypeAny, {
    customerPhone: string;
    customerName: string;
    tableId: string;
    startAt: string;
    feeAmount?: number | undefined;
    feeType?: "ADVANCE" | "CHARGE" | undefined;
    endAt?: string | undefined;
}, {
    customerPhone: string;
    customerName: string;
    tableId: string;
    startAt: string;
    feeAmount?: number | undefined;
    feeType?: "ADVANCE" | "CHARGE" | undefined;
    endAt?: string | undefined;
}>, {
    customerPhone: string;
    customerName: string;
    tableId: string;
    startAt: string;
    feeAmount?: number | undefined;
    feeType?: "ADVANCE" | "CHARGE" | undefined;
    endAt?: string | undefined;
}, {
    customerPhone: string;
    customerName: string;
    tableId: string;
    startAt: string;
    feeAmount?: number | undefined;
    feeType?: "ADVANCE" | "CHARGE" | undefined;
    endAt?: string | undefined;
}>;
export declare const updateBookingStatusSchema: z.ZodObject<{
    status: z.ZodEnum<["SEATED", "COMPLETED", "CANCELLED"]>;
}, "strip", z.ZodTypeAny, {
    status: "SEATED" | "COMPLETED" | "CANCELLED";
}, {
    status: "SEATED" | "COMPLETED" | "CANCELLED";
}>;
//# sourceMappingURL=tableBooking.schema.d.ts.map