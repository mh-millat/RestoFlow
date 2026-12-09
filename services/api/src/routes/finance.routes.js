"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const businessDay_js_1 = require("../lib/businessDay.js");
const errors_js_1 = require("../lib/errors.js");
const prisma_js_1 = require("../lib/prisma.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const finance_schema_js_1 = require("../schemas/finance.schema.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.requireAuth, (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN), auth_middleware_js_1.requireTenantScope);
/**
 * PATCH /api/tenant/settings
 * Updates tenant cutoffHour, slogan, or hqAddress (ADMIN only).
 */
router.patch("/tenant/settings", (0, validate_middleware_js_1.validate)(finance_schema_js_1.updateTenantSettingsSchema), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const { cutoffHour, slogan, hqAddress } = req.body;
        const tenant = await prisma_js_1.prisma.tenant.update({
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
    }
    catch (err) {
        next(err);
    }
});
/**
 * GET /api/finance/summary
 * Aggregates branch financial statements in Asia/Dhaka with configurable cutoffHour.
 * Supports archived branches for historical reporting.
 */
router.get("/finance/summary", (0, validate_middleware_js_1.validate)({ query: finance_schema_js_1.financeSummaryQuerySchema }), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const { branchId, period, date, cutoffHour: queryCutoffHour, } = req.query;
        const tenant = await prisma_js_1.prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { cutoffHour: true },
        });
        if (!tenant) {
            throw (0, errors_js_1.notFound)("Tenant not found");
        }
        const cutoffHour = queryCutoffHour ?? tenant.cutoffHour ?? 4;
        const targetDate = date && date.length === 10
            ? date
            : (0, businessDay_js_1.getDhakaBusinessDate)(new Date(), cutoffHour);
        const window = (0, businessDay_js_1.getDhakaPeriodWindow)(targetDate, period, cutoffHour);
        let targetBranchIds = [];
        if (branchId && branchId !== "all") {
            const branch = await prisma_js_1.prisma.branch.findUnique({
                where: { id: branchId },
                select: { id: true, tenantId: true },
            });
            if (!branch) {
                throw (0, errors_js_1.notFound)("Branch not found");
            }
            if (branch.tenantId !== tenantId) {
                throw (0, errors_js_1.forbidden)("Cross-tenant branch access is forbidden");
            }
            targetBranchIds = [branch.id];
        }
        else {
            const branches = await prisma_js_1.prisma.branch.findMany({
                where: { tenantId },
                select: { id: true },
            });
            targetBranchIds = branches.map((b) => b.id);
        }
        const [orders, bookings] = await Promise.all([
            prisma_js_1.prisma.order.findMany({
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
            prisma_js_1.prisma.booking.findMany({
                where: {
                    branchId: { in: targetBranchIds },
                    startAt: { gte: window.start, lt: window.end },
                    status: { not: client_1.BookingStatus.CANCELLED },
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
        const paymentMethodTotals = {
            CASH: 0,
            BKASH: 0,
            NAGAD: 0,
            CARD: 0,
        };
        const voided = { count: 0, total: 0 };
        const refunded = { count: 0, total: 0 };
        for (const order of orders) {
            if (order.status === client_1.OrderStatus.PAID) {
                paidOrderCount += 1;
                grossFoodSales += order.foodTotal;
                netCollectedSales += order.netPayable;
                for (const payment of order.payments) {
                    paymentMethodTotals[payment.method] = Number((paymentMethodTotals[payment.method] + payment.amount).toFixed(2));
                }
            }
            else if (order.status === client_1.OrderStatus.VOIDED) {
                voided.count += 1;
                voided.total = Number((voided.total + order.foodTotal).toFixed(2));
            }
            else if (order.status === client_1.OrderStatus.REFUNDED) {
                refunded.count += 1;
                refunded.total = Number((refunded.total + order.foodTotal).toFixed(2));
            }
        }
        grossFoodSales = Number(grossFoodSales.toFixed(2));
        netCollectedSales = Number(netCollectedSales.toFixed(2));
        const averageOrderValue = paidOrderCount > 0
            ? Number((grossFoodSales / paidOrderCount).toFixed(2))
            : 0;
        let advanceTotal = 0;
        let advanceCount = 0;
        let chargeTotal = 0;
        let chargeCount = 0;
        for (const booking of bookings) {
            const fee = booking.feeAmount ?? 0;
            if (booking.feeType === client_1.FeeType.ADVANCE) {
                advanceCount += 1;
                advanceTotal = Number((advanceTotal + fee).toFixed(2));
            }
            else if (booking.feeType === client_1.FeeType.CHARGE) {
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
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=finance.routes.js.map