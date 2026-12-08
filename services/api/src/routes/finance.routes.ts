import { Router } from "express";
import { BookingStatus, FeeType, OrderStatus, PaymentMethod, Role } from "@prisma/client";
import {
  getDhakaBusinessDate,
  getDhakaPeriodWindow,
} from "../lib/businessDay.js";
import { forbidden, notFound } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import {
  requireAuth,
  requireRole,
  requireTenantScope,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  financeSummaryQuerySchema,
  updateTenantSettingsSchema,
} from "../schemas/finance.schema.js";

const router = Router();

router.use(requireAuth, requireRole(Role.ADMIN), requireTenantScope);

/**
 * PATCH /api/tenant/settings
 * Updates tenant cutoffHour, slogan, or hqAddress (ADMIN only).
 */
router.patch(
  "/tenant/settings",
  validate(updateTenantSettingsSchema),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const { cutoffHour, slogan, hqAddress } = req.body;

      const tenant = await prisma.tenant.update({
        where: { id: tenantId },
        data: {
          ...(cutoffHour !== undefined ? { cutoffHour } : {}),
          ...(slogan !== undefined ? { slogan: slogan || null } : {}),
          ...(hqAddress !== undefined ? { hqAddress } : {}),
        },
        select: {
          id: true,
          name: true,
          logo: true,
          hqAddress: true,
          slogan: true,
          subdomain: true,
          cutoffHour: true,
        },
      });

      res.json({ tenant });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/finance/summary
 * Aggregates branch financial statements in Asia/Dhaka with configurable cutoffHour.
 * Supports archived branches for historical reporting.
 */
router.get(
  "/finance/summary",
  validate({ query: financeSummaryQuerySchema }),
  async (req, res, next) => {
    try {
      const tenantId = req.user!.tenantId!;
      const {
        branchId,
        period,
        date,
        cutoffHour: queryCutoffHour,
      } = req.query as unknown as {
        branchId?: string;
        period: "day" | "week" | "month";
        date?: string;
        cutoffHour?: number;
      };

      const tenant = await prisma.tenant.findUnique({
        where: { id: tenantId },
        select: { cutoffHour: true },
      });

      if (!tenant) {
        throw notFound("Tenant not found");
      }

      const cutoffHour = queryCutoffHour ?? tenant.cutoffHour ?? 4;
      const targetDate =
        date && date.length === 10
          ? date
          : getDhakaBusinessDate(new Date(), cutoffHour);
      const window = getDhakaPeriodWindow(targetDate, period, cutoffHour);

      let targetBranchIds: string[] = [];
      if (branchId && branchId !== "all") {
        const branch = await prisma.branch.findUnique({
          where: { id: branchId },
          select: { id: true, tenantId: true },
        });
        if (!branch) {
          throw notFound("Branch not found");
        }
        if (branch.tenantId !== tenantId) {
          throw forbidden("Cross-tenant branch access is forbidden");
        }
        targetBranchIds = [branch.id];
      } else {
        const branches = await prisma.branch.findMany({
          where: { tenantId },
          select: { id: true },
        });
        targetBranchIds = branches.map((b) => b.id);
      }

      const [orders, bookings] = await Promise.all([
        prisma.order.findMany({
          where: {
            branchId: { in: targetBranchIds },
            createdAt: { gte: window.start, lt: window.end },
          },
          include: {
            branch: {
              select: { id: true, name: true, isArchived: true },
            },
            table: {
              select: { id: true, code: true },
            },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.booking.findMany({
          where: {
            branchId: { in: targetBranchIds },
            startAt: { gte: window.start, lt: window.end },
            status: { not: BookingStatus.CANCELLED },
            feeAmount: { gt: 0 },
          },
          select: {
            id: true,
            feeAmount: true,
            feeType: true,
          },
        }),
      ]);

      let grossFoodSales = 0;
      let netCollectedSales = 0;
      let paidOrderCount = 0;

      const paymentMethodTotals: Record<PaymentMethod, number> = {
        CASH: 0,
        BKASH: 0,
        NAGAD: 0,
        CARD: 0,
      };

      const voided = { count: 0, total: 0 };
      const refunded = { count: 0, total: 0 };

      for (const order of orders) {
        if (order.status === OrderStatus.PAID) {
          paidOrderCount += 1;
          grossFoodSales += order.foodTotal;
          netCollectedSales += order.netPayable;
          for (const payment of order.payments) {
            paymentMethodTotals[payment.method] = Number(
              (paymentMethodTotals[payment.method] + payment.amount).toFixed(2)
            );
          }
        } else if (order.status === OrderStatus.VOIDED) {
          voided.count += 1;
          voided.total = Number((voided.total + order.foodTotal).toFixed(2));
        } else if (order.status === OrderStatus.REFUNDED) {
          refunded.count += 1;
          refunded.total = Number((refunded.total + order.foodTotal).toFixed(2));
        }
      }

      grossFoodSales = Number(grossFoodSales.toFixed(2));
      netCollectedSales = Number(netCollectedSales.toFixed(2));
      const averageOrderValue =
        paidOrderCount > 0
          ? Number((grossFoodSales / paidOrderCount).toFixed(2))
          : 0;

      let advanceTotal = 0;
      let advanceCount = 0;
      let chargeTotal = 0;
      let chargeCount = 0;

      for (const booking of bookings) {
        const fee = booking.feeAmount ?? 0;
        if (booking.feeType === FeeType.ADVANCE) {
          advanceCount += 1;
          advanceTotal = Number((advanceTotal + fee).toFixed(2));
        } else if (booking.feeType === FeeType.CHARGE) {
          chargeCount += 1;
          chargeTotal = Number((chargeTotal + fee).toFixed(2));
        }
      }

      res.json({
        window: {
          period,
          date: targetDate,
          cutoffHour,
          startAt: window.start.toISOString(),
          endAt: window.end.toISOString(),
        },
        summary: {
          grossPaidSales: grossFoodSales,
          grossFoodSales,
          netCollectedSales,
          paidOrderCount,
          averageOrderValue,
          paymentMethodTotals,
          voided,
          refunded,
          bookingFees: {
            totalCollected: Number((advanceTotal + chargeTotal).toFixed(2)),
            advanceTotal,
            advanceCount,
            chargeTotal,
            chargeCount,
          },
        },
        recentOrders: orders.slice(0, 25),
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
