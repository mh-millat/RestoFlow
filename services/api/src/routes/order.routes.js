"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const businessDay_js_1 = require("../lib/businessDay.js");
const errors_js_1 = require("../lib/errors.js");
const prisma_js_1 = require("../lib/prisma.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const order_schema_js_1 = require("../schemas/order.schema.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.requireAuth, (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN, client_1.Role.COUNTER), auth_middleware_js_1.requireTenantScope);
async function assertBranchAccess(req, branchId, requireActive = false) {
    const branch = await prisma_js_1.prisma.branch.findUnique({
        where: { id: branchId },
        include: {
            tenant: {
                select: { id: true, cutoffHour: true },
            },
        },
    });
    if (!branch) {
        throw (0, errors_js_1.notFound)("Branch not found");
    }
    if (branch.tenantId !== req.user.tenantId) {
        throw (0, errors_js_1.forbidden)("Cross-tenant branch access is forbidden");
    }
    if (req.user.role === client_1.Role.COUNTER && req.user.branchId !== branchId) {
        throw (0, errors_js_1.forbidden)("Cross-branch access is forbidden for COUNTER staff");
    }
    if (requireActive && branch.isArchived) {
        throw (0, errors_js_1.badRequest)("Archived branches cannot accept new orders");
    }
    return branch;
}
/**
 * POST /api/branches/:branchId/orders
 * Post-meal counter checkout: snapshots active menu items, auto-credits ADVANCE
 * booking fees, reconciles split payments, and generates an atomic receipt number.
 */
router.post("/branches/:branchId/orders", (0, validate_middleware_js_1.validate)(order_schema_js_1.createOrderSchema), async (req, res, next) => {
    try {
        const branchId = String(req.params.branchId);
        const branch = await assertBranchAccess(req, branchId, true);
        const tenantId = req.user.tenantId;
        const { tableId, bookingId, customerPhone, items, payments } = req.body;
        // 1. Fetch & validate active menu items for this tenant
        const typedItems = items;
        const requestedIds = Array.from(new Set(typedItems.map((i) => i.menuItemId)));
        const menuItems = await prisma_js_1.prisma.menuItem.findMany({
            where: {
                id: { in: requestedIds },
                tenantId,
            },
        });
        const menuMap = new Map(menuItems.map((m) => [m.id, m]));
        const itemSnapshots = items.map((entry) => {
            const menuItem = menuMap.get(entry.menuItemId);
            if (!menuItem) {
                throw (0, errors_js_1.badRequest)(`Menu item ${entry.menuItemId} does not exist for this restaurant`);
            }
            if (!menuItem.isActive) {
                throw (0, errors_js_1.badRequest)(`Menu item "${menuItem.name}" is currently inactive and cannot be ordered`);
            }
            const lineTotal = Number((menuItem.basePrice * entry.quantity).toFixed(2));
            return {
                menuItemId: menuItem.id,
                name: menuItem.name,
                unitPrice: menuItem.basePrice,
                quantity: entry.quantity,
                lineTotal,
            };
        });
        const foodTotal = Number(itemSnapshots
            .reduce((sum, i) => sum + i.lineTotal, 0)
            .toFixed(2));
        // 2. Resolve optional table / booking and auto-credit ADVANCE fee
        let resolvedTableId = tableId || null;
        let resolvedBookingId = bookingId || null;
        let advanceCredited = 0;
        if (resolvedTableId) {
            const table = await prisma_js_1.prisma.diningTable.findUnique({
                where: { id: resolvedTableId },
            });
            if (!table || table.branchId !== branchId) {
                throw (0, errors_js_1.notFound)("Selected dining table not found in this branch");
            }
        }
        let activeSeatedBooking = null;
        if (resolvedBookingId) {
            activeSeatedBooking = await prisma_js_1.prisma.booking.findUnique({
                where: { id: resolvedBookingId },
            });
            if (!activeSeatedBooking || activeSeatedBooking.branchId !== branchId) {
                throw (0, errors_js_1.notFound)("Linked booking not found in this branch");
            }
            if (!resolvedTableId) {
                resolvedTableId = activeSeatedBooking.tableId;
            }
        }
        else if (resolvedTableId) {
            activeSeatedBooking = await prisma_js_1.prisma.booking.findFirst({
                where: {
                    tableId: resolvedTableId,
                    branchId,
                    status: client_1.BookingStatus.SEATED,
                },
                orderBy: { startAt: "desc" },
            });
            if (activeSeatedBooking) {
                resolvedBookingId = activeSeatedBooking.id;
            }
        }
        if (activeSeatedBooking &&
            activeSeatedBooking.status === client_1.BookingStatus.SEATED &&
            activeSeatedBooking.feeType === client_1.FeeType.ADVANCE &&
            activeSeatedBooking.feeAmount &&
            activeSeatedBooking.feeAmount > 0) {
            advanceCredited = Number(Math.min(foodTotal, activeSeatedBooking.feeAmount).toFixed(2));
        }
        const netPayable = Number(Math.max(0, foodTotal - advanceCredited).toFixed(2));
        // 3. Reconcile split payments against netPayable
        const cleanPayments = payments
            .filter((p) => p.amount > 0)
            .map((p) => ({
            method: p.method,
            amount: Number(p.amount.toFixed(2)),
        }));
        const paymentSum = Number(cleanPayments
            .reduce((sum, p) => sum + p.amount, 0)
            .toFixed(2));
        if (netPayable > 0 && cleanPayments.length === 0) {
            throw (0, errors_js_1.badRequest)("Payment entries must cover the net payable total");
        }
        if (Math.abs(paymentSum - netPayable) > 0.01) {
            throw (0, errors_js_1.badRequest)(`Payment total (${paymentSum.toFixed(2)}) must equal net payable (${netPayable.toFixed(2)})`);
        }
        // 4. Resolve staff display name snapshot
        const userRecord = await prisma_js_1.prisma.user.findUnique({
            where: { id: req.user.userId },
            select: {
                email: true,
                staffProfile: { select: { name: true } },
            },
        });
        const handledByName = userRecord?.staffProfile?.name ?? userRecord?.email ?? req.user.email;
        // 5. Atomically increment per-tenant ReceiptCounter
        const counter = await prisma_js_1.prisma.receiptCounter.upsert({
            where: { tenantId },
            update: { lastNumber: { increment: 1 } },
            create: { tenantId, lastNumber: 1001 },
        });
        const receiptNumber = `#RF-${counter.lastNumber}`;
        // 6. Create Order and complete linked SEATED booking if applicable
        const order = await prisma_js_1.prisma.order.create({
            data: {
                branchId,
                tableId: resolvedTableId,
                bookingId: resolvedBookingId,
                handledByUserId: req.user.userId,
                handledByName,
                receiptNumber,
                customerPhone: customerPhone || null,
                items: itemSnapshots,
                foodTotal,
                advanceCredited,
                netPayable,
                payments: cleanPayments,
                status: client_1.OrderStatus.PAID,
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
        if (activeSeatedBooking &&
            activeSeatedBooking.status === client_1.BookingStatus.SEATED) {
            await prisma_js_1.prisma.booking.update({
                where: { id: activeSeatedBooking.id },
                data: { status: client_1.BookingStatus.COMPLETED },
            });
        }
        res.status(201).json({ order, cutoffHour: branch.tenant.cutoffHour });
    }
    catch (err) {
        next(err);
    }
});
/**
 * GET /api/branches/:branchId/orders
 * Lists branch orders for receipt re-printing and void/refund management.
 */
router.get("/branches/:branchId/orders", async (req, res, next) => {
    try {
        const branchId = String(req.params.branchId);
        const branch = await assertBranchAccess(req, branchId);
        const statusParam = typeof req.query.status === "string" &&
            Object.values(client_1.OrderStatus).includes(req.query.status)
            ? req.query.status
            : undefined;
        const searchParam = typeof req.query.search === "string" && req.query.search.trim()
            ? req.query.search.trim()
            : undefined;
        const dateParam = typeof req.query.date === "string" &&
            /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
            ? req.query.date
            : undefined;
        const dateWindow = dateParam
            ? (0, businessDay_js_1.getDhakaBusinessDayWindow)(dateParam, branch.tenant.cutoffHour)
            : undefined;
        const orders = await prisma_js_1.prisma.order.findMany({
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
    }
    catch (err) {
        next(err);
    }
});
/**
 * PATCH /api/orders/:orderId/void-or-refund
 * Marks an order as VOIDED or REFUNDED with a required reason (never hard-deletes).
 * COUNTER staff may only void/refund orders from the current Asia/Dhaka business day.
 */
router.patch("/orders/:orderId/void-or-refund", (0, validate_middleware_js_1.validate)(order_schema_js_1.voidOrRefundOrderSchema), async (req, res, next) => {
    try {
        const orderId = String(req.params.orderId);
        const { status, reason } = req.body;
        const existing = await prisma_js_1.prisma.order.findUnique({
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
            throw (0, errors_js_1.notFound)("Order not found");
        }
        if (existing.branch.tenantId !== req.user.tenantId) {
            throw (0, errors_js_1.forbidden)("Cross-tenant order access is forbidden");
        }
        if (req.user.role === client_1.Role.COUNTER &&
            req.user.branchId !== existing.branchId) {
            throw (0, errors_js_1.forbidden)("Cross-branch void/refund is forbidden for COUNTER staff");
        }
        if (existing.status !== client_1.OrderStatus.PAID) {
            throw (0, errors_js_1.badRequest)(`Order ${existing.receiptNumber} is already ${existing.status}`);
        }
        if (req.user.role === client_1.Role.COUNTER) {
            const cutoffHour = existing.branch.tenant.cutoffHour;
            const orderBusinessDate = (0, businessDay_js_1.getDhakaBusinessDate)(existing.createdAt, cutoffHour);
            const currentBusinessDate = (0, businessDay_js_1.getDhakaBusinessDate)(new Date(), cutoffHour);
            if (orderBusinessDate !== currentBusinessDate) {
                throw (0, errors_js_1.forbidden)("COUNTER staff can only void or refund orders from the current business day. Contact an ADMIN for older orders.");
            }
        }
        const order = await prisma_js_1.prisma.order.update({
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
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=order.routes.js.map