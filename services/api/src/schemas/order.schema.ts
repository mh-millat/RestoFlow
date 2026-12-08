import { OrderStatus, PaymentMethod } from "@prisma/client";
import { z } from "zod";

export const createOrderSchema = z.object({
  tableId: z.string().trim().optional().or(z.literal("")),
  bookingId: z.string().trim().optional().or(z.literal("")),
  customerPhone: z.string().trim().optional().or(z.literal("")),
  items: z
    .array(
      z.object({
        menuItemId: z.string().trim().min(1, "menuItemId is required"),
        quantity: z.coerce.number().int().min(1, "Quantity must be at least 1"),
      })
    )
    .min(1, "At least one menu item is required"),
  payments: z
    .array(
      z.object({
        method: z.nativeEnum(PaymentMethod),
        amount: z.coerce.number().min(0, "Payment amount cannot be negative"),
      })
    )
    .min(1, "At least one payment entry is required"),
});

export const voidOrRefundOrderSchema = z.object({
  status: z.enum([OrderStatus.VOIDED, OrderStatus.REFUNDED]),
  reason: z
    .string()
    .trim()
    .min(3, "A reason (min 3 characters) is required for void/refund"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type VoidOrRefundOrderInput = z.infer<typeof voidOrRefundOrderSchema>;
