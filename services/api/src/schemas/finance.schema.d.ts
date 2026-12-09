import { z } from "zod";
export declare const updateTenantSettingsSchema: z.ZodObject<{
    cutoffHour: z.ZodOptional<z.ZodNumber>;
    slogan: z.ZodOptional<z.ZodString>;
    hqAddress: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    hqAddress?: string | undefined;
    slogan?: string | undefined;
    cutoffHour?: number | undefined;
}, {
    hqAddress?: string | undefined;
    slogan?: string | undefined;
    cutoffHour?: number | undefined;
}>;
export declare const financeSummaryQuerySchema: z.ZodObject<{
    branchId: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    period: z.ZodDefault<z.ZodEnum<["day", "week", "month"]>>;
    date: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    cutoffHour: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    period: "month" | "week" | "day";
    date?: string | undefined;
    branchId?: string | undefined;
    cutoffHour?: number | undefined;
}, {
    date?: string | undefined;
    branchId?: string | undefined;
    period?: "month" | "week" | "day" | undefined;
    cutoffHour?: number | undefined;
}>;
export type UpdateTenantSettingsInput = z.infer<typeof updateTenantSettingsSchema>;
export type FinanceSummaryQuery = z.infer<typeof financeSummaryQuerySchema>;
//# sourceMappingURL=finance.schema.d.ts.map