import { z } from "zod";
export declare const createMenuItemSchema: z.ZodObject<{
    name: z.ZodString;
    category: z.ZodString;
    basePrice: z.ZodNumber;
    imageUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    isActive: z.ZodDefault<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    category: string;
    basePrice: number;
    isActive: boolean;
    imageUrl?: string | undefined;
}, {
    name: string;
    category: string;
    basePrice: number;
    imageUrl?: string | undefined;
    isActive?: boolean | undefined;
}>;
export declare const updateMenuItemSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    category: z.ZodOptional<z.ZodString>;
    basePrice: z.ZodOptional<z.ZodNumber>;
    imageUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    category?: string | undefined;
    basePrice?: number | undefined;
    imageUrl?: string | undefined;
    isActive?: boolean | undefined;
}, {
    name?: string | undefined;
    category?: string | undefined;
    basePrice?: number | undefined;
    imageUrl?: string | undefined;
    isActive?: boolean | undefined;
}>;
export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;
//# sourceMappingURL=menu.schema.d.ts.map