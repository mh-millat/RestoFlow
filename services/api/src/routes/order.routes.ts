import { Router, type Request } from "express";
import { BookingStatus, FeeType, OrderStatus, Role } from "@prisma/client";
import {
  getDhakaBusinessDate,
  getDhakaBusinessDayWindow,
} from "../lib/businessDay.js";
import { badRequest, forbidden, notFound } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import {
  requireAuth,
  requireRole,
  requireTenantScope,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createOrderSchema,
  voidOrRefundOrderSchema,
} from "../schemas/order.schema.js";

const router = Router();

router.use(requireAuth, requireRole(Role.ADMIN, Role.COUNTER), requireTenantScope);

async function assertBranchAccess(
  req: Request,
  branchId: string,
  requireActive = false
) {
  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
    include: {
      tenant: {
        select: { id: true, cutoffHour: true },
      },
    },
  });

  if (!branch) {
    throw notFound("Branch not found");
  }
  if (branch.tenantId !== req.user!.tenantId!) {
    throw forbidden("Cross-tenant branch access is forbidden");
  }
  if (req.user!.role === Role.COUNTER && req.user!.branchId !== branchId) {
    throw forbidden("Cross-branch access is forbidden for COUNTER staff");
  }
  if (requireActive && branch.isArchived) {
    throw badRequest("Archived branches cannot accept new orders");
  }

  return branch;
}

/**
 * POST /api/branches/:branchId/orders
 * Post-meal counter checkout: snapshots active menu items, auto-credits ADVANCE
 * booking fees, reconciles split payments, and generates an atomic receipt number.
 */
router.post(
  "/branches/:branchId/orders",
  validate(createOrderSchema),
  async (req, res, next) => {
    try {
      const branchId = String(req.params.branchId);
      const branch = await assertBranchAccess(req, branchId, true);
      const tenantId = req.user!.tenantId!;

      const { tableId, bookingId, customerPhone, items, payments } = req.body;

      // 1. Fetch & validate active menu items for this tenant
      const typedItems = items as { menuItemId: string; quantity: number }[];
      const requestedIds: string[] = Array.from(
        new Set(typedItems.map((i) => i.menuItemId))
      );

      const menuItems = await prisma.menuItem.findMany({
        where: {
          id: { in: requestedIds },
          tenantId,
        },
      });

      const menuMap = new Map(menuItems.map((m) => [m.id, m]));

      const itemSnapshots = items.map(
        (entry: { menuItemId: string; quantity: number }) => {
          const menuItem = menuMap.get(entry.menuItemId);
          if (!menuItem) {
            throw badRequest(
              `Menu item ${entry.menuItemId} does not exist for this restaurant`
            );
          }
          if (!menuItem.isActive) {
            throw badRequest(
              `Menu item "${menuItem.name}" is currently inactive and cannot be ordered`
            );
          }
          const lineTotal = Number(
            (menuItem.basePrice * entry.quantity).toFixed(2)
          );
          return {
            menuItemId: menuItem.id,
            name: menuItem.name,
            unitPrice: menuItem.basePrice,
            quantity: entry.quantity,
            lineTotal,
          };
        }
      );

      const foodTotal = Number(
        itemSnapshots
          .reduce((sum: number, i: { lineTotal: number }) => sum + i.lineTotal, 0)
          .toFixed(2)
      );

      // 2. Resolve optional table / booking and auto-credit ADVANCE fee
      let resolvedTableId: string | null = tableId || null;
      let resolvedBookingId: string | null = bookingId || null;
      let advanceCredited = 0;

      if (resolvedTableId) {
        const table = await prisma.diningTable.findUnique({
          where: { id: resolvedTableId },
        });
        if (!table || table.branchId !== branchId) {
          throw notFound("Selected dining table not found in this branch");
        }
      }

      let activeSeatedBooking = null;
      if (resolvedBookingId) {
        activeSeatedBooking = await prisma.booking.findUnique({
          where: { id: resolvedBookingId },
        });
        if (!activeSeatedBooking || activeSeatedBooking.branchId !== branchId) {
          throw notFound("Linked booking not found in this branch");
        }
        if (!resolvedTableId) {
          resolvedTableId = activeSeatedBooking.tableId;
        }
      } else if (resolvedTableId) {
        activeSeatedBooking = await prisma.booking.findFirst({
          where: {
            tableId: resolvedTableId,
            branchId,
            status: BookingStatus.SEATED,
          },
          orderBy: { startAt: "desc" },
        });
        if (activeSeatedBooking) {
          resolvedBookingId = activeSeatedBooking.id;
        }
      }

      if (
        activeSeatedBooking &&
        activeSeatedBooking.status === BookingStatus.SEATED &&
        activeSeatedBooking.feeType === FeeType.ADVANCE &&
        activeSeatedBooking.feeAmount &&
        activeSeatedBooking.feeAmount > 0
      ) {
        advanceCredited = Number(
          Math.min(foodTotal, activeSeatedBooking.feeAmount).toFixed(2)
        );
      }

      const netPayable = Number(
        Math.max(0, foodTotal - advanceCredited).toFixed(2)
      );

      // 3. Reconcile split payments against netPayable
      const cleanPayments = payments
        .filter((p: { amount: number }) => p.amount > 0)
        .map((p: { method: string; amount: number }) => ({
          method: p.method,
          amount: Number(p.amount.toFixed(2)),
        }));

      const paymentSum = Number(
        cleanPayments
          .reduce((sum: number, p: { amount: number }) => sum + p.amount, 0)
          .toFixed(2)
      );

      if (netPayable > 0 && cleanPayments.length === 0) {
        throw badRequest("Payment entries must cover the net payable total");
      }

      if (Math.abs(paymentSum - netPayable) > 0.01) {
        throw badRequest(
          `Payment total (${paymentSum.toFixed(2)}) must equal net payable (${netPayable.toFixed(2)})`
        );
      }

      // 4. Resolve staff display name snapshot
      const userRecord = await prisma.user.findUnique({
        where: { id: req.user!.userId },
        select: {
          email: true,
          staffProfile: { select: { name: true } },
        },
      });
      const handledByName =
        userRecord?.staffProfile?.name ?? userRecord?.email ?? req.user!.email;

      // 5. Atomically increment per-tenant ReceiptCounter
      const counter = await prisma.receiptCounter.upsert({
        where: { tenantId },
        update: { lastNumber: { increment: 1 } },
        create: { tenantId, lastNumber: 1001 },
      });
      const receiptNumber = `#RF-${counter.lastNumber}`;

      // 6. Create Order and complete linked SEATED booking if applicable
      const order = await prisma.order.create({
        data: {
          branchId,
          tableId: resolvedTableId,
          bookingId: resolvedBookingId,
          handledByUserId: req.user!.userId,
          handledByName,
          receiptNumber,
          customerPhone: customerPhone || null,
          items: itemSnapshots,
          foodTotal,
          advanceCredited,
          netPayable,
          payments: cleanPayments,
          status: OrderStatus.PAID,
        },
        include: {
          branch: {
            select: { id: true, name: true, address: true, phone: true },
          },
          table: {
            select: { id: true, code: true },
          },
          booking: {
            select: {
              id: true,
              customerName: true,
              feeAmount: true,
              feeType: true,
              status: true,
            },
          },
        },
      });

      if (
        activeSeatedBooking &&
        activeSeatedBooking.status === BookingStatus.SEATED
      ) {
        await prisma.booking.update({
          where: { id: activeSeatedBooking.id },
          data: { status: BookingStatus.COMPLETED },
        });
      }

      res.status(201).json({ order, cutoffHour: branch.tenant.cutoffHour });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/branches/:branchId/orders
 * Lists branch orders for receipt re-printing and void/refund management.
 */
router.get("/branches/:branchId/orders", async (req, res, next) => {
  try {
    const branchId = String(req.params.branchId);
    const branch = await assertBranchAccess(req, branchId);

    const statusParam =
      typeof req.query.status === "string" &&
      Object.values(OrderStatus).includes(req.query.status as OrderStatus)
        ? (req.query.status as OrderStatus)
        : undefined;

    const searchParam =
      typeof req.query.search === "string" && req.query.search.trim()
        ? req.query.search.trim()
        : undefined;

    const dateParam =
      typeof req.query.date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
        ? req.query.date
        : undefined;

    const dateWindow = dateParam
      ? getDhakaBusinessDayWindow(dateParam, branch.tenant.cutoffHour)
      : undefined;

    const orders = await prisma.order.findMany({
      where: {
        branchId,
        ...(statusParam ? { status: statusParam } : {}),
        ...(searchParam
          ? { receiptNumber: { contains: searchParam, mode: "insensitive" } }
          : {}),
        ...(dateWindow
          ? { createdAt: { gte: dateWindow.start, lt: dateWindow.end } }
          : {}),
      },
      include: {
        branch: {
          select: { id: true, name: true, address: true, phone: true },
        },
        table: {
          select: { id: true, code: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/orders/:orderId/void-or-refund
 * Marks an order as VOIDED or REFUNDED with a required reason (never hard-deletes).
 * COUNTER staff may only void/refund orders from the current Asia/Dhaka business day.
 */
router.patch(
  "/orders/:orderId/void-or-refund",
  validate(voidOrRefundOrderSchema),
  async (req, res, next) => {
    try {
      const orderId = String(req.params.orderId);
      const { status, reason } = req.body;

      const existing = await prisma.order.findUnique({
        where: { id: orderId },
        include: {
          branch: {
            include: {
              tenant: { select: { id: true, cutoffHour: true } },
            },
          },
        },
      });

      if (!existing) {
        throw notFound("Order not found");
      }

      if (existing.branch.tenantId !== req.user!.tenantId!) {
        throw forbidden("Cross-tenant order access is forbidden");
      }

      if (
        req.user!.role === Role.COUNTER &&
        req.user!.branchId !== existing.branchId
      ) {
        throw forbidden("Cross-branch void/refund is forbidden for COUNTER staff");
      }

      if (existing.status !== OrderStatus.PAID) {
        throw badRequest(
          `Order ${existing.receiptNumber} is already ${existing.status}`
        );
      }

      if (req.user!.role === Role.COUNTER) {
        const cutoffHour = existing.branch.tenant.cutoffHour;
        const orderBusinessDate = getDhakaBusinessDate(
          existing.createdAt,
          cutoffHour
        );
        const currentBusinessDate = getDhakaBusinessDate(
          new Date(),
          cutoffHour
        );

        if (orderBusinessDate !== currentBusinessDate) {
          throw forbidden(
            "COUNTER staff can only void or refund orders from the current business day. Contact an ADMIN for older orders."
          );
        }
      }

      const order = await prisma.order.update({
        where: { id: orderId },
        data: {
          status,
          voidOrRefundReason: reason,
          voidedOrRefundedAt: new Date(),
        },
        include: {
          branch: {
            select: { id: true, name: true, address: true, phone: true },
          },
          table: {
            select: { id: true, code: true },
          },
        },
      });

      res.json({ order });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
