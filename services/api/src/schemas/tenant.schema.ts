import { z } from "zod";

export const createTenantSchema = z.object({
  logo: z.string().trim().url("Valid logo URL is required"),
  name: z.string().trim().min(2, "Restaurant name is required"),
  hqAddress: z.string().trim().min(4, "HQ address is required"),
  subdomain: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, "Subdomain is required")
    .regex(
      /^[a-z0-9.-]+$/,
      "Subdomain may only contain lowercase letters, numbers, dots, and hyphens"
    ),
  slogan: z.string().trim().optional(),
  cutoffHour: z.coerce.number().int().min(0).max(23).default(4),
});

export const createTenantAdminSchema = z.object({
  email: z.string().trim().email("Valid email address is required").toLowerCase(),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters long"),
});

export type CreateTenantInput = z.infer<typeof createTenantSchema>;
export type CreateTenantAdminInput = z.infer<typeof createTenantAdminSchema>;
