import { StaffType } from "@prisma/client";
import { z } from "zod";

export const createStaffSchema = z
  .object({
    branchId: z.string().trim().min(1, "Branch is required"),
    type: z.nativeEnum(StaffType),
    avatarUrl: z.string().trim().url().optional().or(z.literal("")),
    name: z.string().trim().min(2, "Full name is required"),
    phone: z.string().trim().min(5, "Phone number is required"),
    homeAddress: z.string().trim().optional(),
    designation: z.string().trim().optional(),
    notes: z.string().trim().optional(),
    email: z
      .string()
      .trim()
      .email("Valid email address is required")
      .toLowerCase()
      .optional()
      .or(z.literal("")),
    password: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.type === StaffType.COUNTER) {
      if (!data.email) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["email"],
          message: "Email is required for COUNTER staff",
        });
      }
      if (!data.password || data.password.length < 6) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["password"],
          message: "Password (min 6 characters) is required for COUNTER staff",
        });
      }
    }
  });

export const updateStaffSchema = z.object({
  branchId: z.string().trim().min(1).optional(),
  type: z.nativeEnum(StaffType).optional(),
  avatarUrl: z.string().trim().url().optional().or(z.literal("")),
  name: z.string().trim().min(2, "Full name is required").optional(),
  phone: z.string().trim().min(5, "Phone number is required").optional(),
  homeAddress: z.string().trim().optional(),
  designation: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  isActive: z.boolean().optional(),
  email: z
    .string()
    .trim()
    .email("Valid email address is required")
    .toLowerCase()
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .optional()
    .or(z.literal("")),
});

export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
