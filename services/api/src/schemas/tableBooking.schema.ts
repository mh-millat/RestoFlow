import { BookingStatus, FeeType } from "@prisma/client";
import { z } from "zod";

export const createTableSchema = z.object({
  code: z.string().trim().min(1, "Table code is required (e.g. T-01)"),
  capacity: z.coerce.number().int().min(1, "Capacity must be at least 1"),
});

export const updateTableSchema = z.object({
  code: z.string().trim().min(1, "Table code is required").optional(),
  capacity: z.coerce
    .number()
    .int()
    .min(1, "Capacity must be at least 1")
    .optional(),
});

export const createBookingSchema = z
  .object({
    tableId: z.string().trim().min(1, "Table selection is required"),
    customerName: z.string().trim().min(2, "Customer name is required"),
    customerPhone: z.string().trim().min(5, "Customer phone is required"),
    startAt: z.string().datetime({ offset: true }).or(z.string().min(1)),
    endAt: z
      .string()
      .datetime({ offset: true })
      .or(z.string().min(1))
      .optional()
      .or(z.literal("")),
    feeAmount: z.coerce.number().positive().optional(),
    feeType: z.nativeEnum(FeeType).optional(),
  })
  .superRefine((data, ctx) => {
    const start = new Date(data.startAt);
    if (Number.isNaN(start.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["startAt"],
        message: "Valid startAt date/time is required",
      });
    }

    if (data.endAt) {
      const end = new Date(data.endAt);
      if (Number.isNaN(end.getTime())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endAt"],
          message: "Valid endAt date/time is required",
        });
      } else if (!Number.isNaN(start.getTime()) && end <= start) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["endAt"],
          message: "endAt must be after startAt",
        });
      }
    }

    if (data.feeAmount !== undefined && data.feeAmount > 0 && !data.feeType) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["feeType"],
        message: "feeType (ADVANCE or CHARGE) is required when feeAmount is set",
      });
    }
  });

export const updateBookingStatusSchema = z.object({
  status: z.enum([
    BookingStatus.SEATED,
    BookingStatus.COMPLETED,
    BookingStatus.CANCELLED,
  ]),
});
