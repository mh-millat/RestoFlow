import { z } from "zod";

export const createBranchSchema = z.object({
  name: z.string().trim().min(2, "Branch name is required"),
  address: z.string().trim().optional(),
  phone: z.string().trim().optional(),
});

export const updateBranchSchema = z.object({
  name: z.string().trim().min(2, "Branch name is required").optional(),
  address: z.string().trim().optional(),
  phone: z.string().trim().optional(),
});

export type CreateBranchInput = z.infer<typeof createBranchSchema>;
export type UpdateBranchInput = z.infer<typeof updateBranchSchema>;
