"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateMenuItemSchema = exports.createMenuItemSchema = void 0;
const zod_1 = require("zod");
exports.createMenuItemSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, "Item name is required"),
    category: zod_1.z.string().trim().min(2, "Category is required"),
    basePrice: zod_1.z.coerce
        .number()
        .positive("Base price must be greater than 0"),
    imageUrl: zod_1.z.string().trim().url().optional().or(zod_1.z.literal("")),
    isActive: zod_1.z.boolean().default(true),
});
exports.updateMenuItemSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, "Item name is required").optional(),
    category: zod_1.z.string().trim().min(2, "Category is required").optional(),
    basePrice: zod_1.z.coerce
        .number()
        .positive("Base price must be greater than 0")
        .optional(),
    imageUrl: zod_1.z.string().trim().url().optional().or(zod_1.z.literal("")),
    isActive: zod_1.z.boolean().optional(),
});
//# sourceMappingURL=menu.schema.js.map