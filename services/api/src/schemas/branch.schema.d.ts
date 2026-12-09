import { z } from "zod";
export declare const createBranchSchema: z.ZodObject<{
    name: z.ZodString;
    address: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    address?: string | undefined;
    phone?: string | undefined;
}, {
    name: string;
    address?: string | undefined;
    phone?: string | undefined;
}>;
export declare const updateBranchSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    address: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    address?: string | undefined;
    name?: string | undefined;
    phone?: string | undefined;
}, {
    address?: string | undefined;
    name?: string | undefined;
    phone?: string | undefined;
}>;
export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
//# sourceMappingURL=branch.schema.d.ts.map