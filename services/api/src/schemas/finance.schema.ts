import { z } from "zod";

export const updateTenantSettingsSchema = z.object({
  cutoffHour: z.coerce.number().int().min(0).max(23).optional(),
  slogan: z.string().trim().optional(),
  hqAddress: z.string().trim().min(4).optional(),
});

export const financeSummaryQuerySchema = z.object({
  branchId: z.string().trim().optional().or(z.literal("")),
  period: z.enum(["day", "week", "month"]).default("day"),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD")
    .optional()
    .or(z.literal("")),
  cutoffHour: z.coerce.number().int().min(0).max(23).optional(),
});

export type UpdateTenantSettingsInput = z.infer<
  typeof updateTenantSettingsSchema
>;
export type FinanceSummaryQuery = z.infer<typeof financeSummaryQuerySchema>;
