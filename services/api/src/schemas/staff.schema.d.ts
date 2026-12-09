import { z } from "zod";
export declare const createStaffSchema: z.ZodEffects<z.ZodObject<{
    branchId: z.ZodString;
    type: z.ZodNativeEnum<{
        COUNTER: "COUNTER";
        GENERAL: "GENERAL";
    }>;
    avatarUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    name: z.ZodString;
    phone: z.ZodString;
    homeAddress: z.ZodOptional<z.ZodString>;
    designation: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
    email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    password: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    type: "COUNTER" | "GENERAL";
    phone: string;
    branchId: string;
    email?: string | undefined;
    password?: string | undefined;
    avatarUrl?: string | undefined;
    designation?: string | undefined;
    homeAddress?: string | undefined;
    notes?: string | undefined;
}, {
    name: string;
    type: "COUNTER" | "GENERAL";
    phone: string;
    branchId: string;
    email?: string | undefined;
    password?: string | undefined;
    avatarUrl?: string | undefined;
    designation?: string | undefined;
    homeAddress?: string | undefined;
    notes?: string | undefined;
}>, {
    name: string;
    type: "COUNTER" | "GENERAL";
    phone: string;
    branchId: string;
    email?: string | undefined;
    password?: string | undefined;
    avatarUrl?: string | undefined;
    designation?: string | undefined;
    homeAddress?: string | undefined;
    notes?: string | undefined;
}, {
    name: string;
    type: "COUNTER" | "GENERAL";
    phone: string;
    branchId: string;
    email?: string | undefined;
    password?: string | undefined;
    avatarUrl?: string | undefined;
    designation?: string | undefined;
    homeAddress?: string | undefined;
    notes?: string | undefined;
}>;
export declare const updateStaffSchema: z.ZodObject<{
    branchId: z.ZodOptional<z.ZodString>;
    type: z.ZodOptional<z.ZodNativeEnum<{
        COUNTER: "COUNTER";
        GENERAL: "GENERAL";
    }>>;
    avatarUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    homeAddress: z.ZodOptional<z.ZodString>;
    designation: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    email: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    password: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    type?: "COUNTER" | "GENERAL" | undefined;
    email?: string | undefined;
    password?: string | undefined;
    phone?: string | undefined;
    branchId?: string | undefined;
    isActive?: boolean | undefined;
    avatarUrl?: string | undefined;
    designation?: string | undefined;
    homeAddress?: string | undefined;
    notes?: string | undefined;
}, {
    name?: string | undefined;
    type?: "COUNTER" | "GENERAL" | undefined;
    email?: string | undefined;
    password?: string | undefined;
    phone?: string | undefined;
    branchId?: string | undefined;
    isActive?: boolean | undefined;
    avatarUrl?: string | undefined;
    designation?: string | undefined;
    homeAddress?: string | undefined;
    notes?: string | undefined;
}>;
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
//# sourceMappingURL=staff.schema.d.ts.map