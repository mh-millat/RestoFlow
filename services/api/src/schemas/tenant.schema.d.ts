import { z } from "zod";
export declare const createTenantSchema: z.ZodObject<{
    logo: z.ZodString;
    name: z.ZodString;
    hqAddress: z.ZodString;
    subdomain: z.ZodString;
    slogan: z.ZodOptional<z.ZodString>;
    cutoffHour: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    name: string;
    logo: string;
    hqAddress: string;
    subdomain: string;
    cutoffHour: number;
    slogan?: string | undefined;
}, {
    name: string;
    logo: string;
    hqAddress: string;
    subdomain: string;
    slogan?: string | undefined;
    cutoffHour?: number | undefined;
}>;
export declare const createTenantAdminSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type CreateTenantAdminInput = z.infer<typeof createTenantAdminSchema>;
//# sourceMappingURL=tenant.schema.d.ts.map