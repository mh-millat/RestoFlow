import { z } from "zod";

export const createMenuItemSchema = z.object({
  name: z.string().trim().min(2, "Item name is required"),
  category: z.string().trim().min(2, "Category is required"),
  basePrice: z.coerce
    .number()
    .positive("Base price must be greater than 0"),
  imageUrl: z.string().trim().url().optional().or(z.literal("")),
  isActive: z.boolean().default(true),
});

export const updateMenuItemSchema = z.object({
  name: z.string().trim().min(2, "Item name is required").optional(),
  category: z.string().trim().min(2, "Category is required").optional(),
  basePrice: z.coerce
    .number()
    .positive("Base price must be greater than 0")
    .optional(),
  imageUrl: z.string().trim().url().optional().or(z.literal("")),
  isActive: z.boolean().optional(),
});

export type CreateMenuItemInput = z.infer<typeof createMenuItemSchema>;
export type UpdateMenuItemInput = z.infer<typeof updateMenuItemSchema>;
