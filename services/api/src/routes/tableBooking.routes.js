"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const errors_js_1 = require("../lib/errors.js");
const prisma_js_1 = require("../lib/prisma.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const tableBooking_schema_js_1 = require("../schemas/tableBooking.schema.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.requireAuth, (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN, client_1.Role.COUNTER), auth_middleware_js_1.requireTenantScope);
async function assertBranchAccess(req, branchId, requireActive = false) {
    const branch = await prisma_js_1.prisma.branch.findUnique({
        where: { id: branchId },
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
        throw (0, errors_js_1.badRequest)("Archived branches cannot accept new tables or bookings");
    }
    return branch;
}
const VALID_BOOKING_TRANSITIONS = {
    BOOKED: [client_1.BookingStatus.SEATED, client_1.BookingStatus.CANCELLED],
    SEATED: [client_1.BookingStatus.COMPLETED, client_1.BookingStatus.CANCELLED],
    COMPLETED: [],
    CANCELLED: [],
};
/**
 * GET /api/branches/:branchId/tables
 * Lists dining tables with live status (AVAILABLE | BOOKED | SEATED) and active booking info.
 */
router.get("/branches/:branchId/tables", async (req, res, next) => {
    try {
        const branchId = String(req.params.branchId);
        await assertBranchAccess(req, branchId);
        const tables = await prisma_js_1.prisma.diningTable.findMany({
            where: { branchId },
            orderBy: { code: "asc" },
            include: {
                bookings: {
                    where: {
                        status: { in: [client_1.BookingStatus.BOOKED, client_1.BookingStatus.SEATED] },
                    },
                    orderBy: { startAt: "asc" },
                },
            },
        });
        const enriched = tables.map((table) => {
            const seatedBooking = table.bookings.find((b) => b.status === client_1.BookingStatus.SEATED);
            const bookedBooking = table.bookings.find((b) => b.status === client_1.BookingStatus.BOOKED);
            let liveStatus = "AVAILABLE";
            if (seatedBooking) {
                liveStatus = "SEATED";
            }
            else if (bookedBooking) {
                liveStatus = "BOOKED";
            }
            return {
                id: table.id,
                branchId: table.branchId,
                code: table.code,
                capacity: table.capacity,
                liveStatus,
                activeBooking: seatedBooking ?? bookedBooking ?? null,
                upcomingBookings: table.bookings,
            };
        });
        res.json({ tables: enriched });
    }
    catch (err) {
        next(err);
    }
});
/**
 * POST /api/branches/:branchId/tables
 * Creates a dining table in the branch (409 if code already exists in branch).
 */
router.post("/branches/:branchId/tables", (0, validate_middleware_js_1.validate)(tableBooking_schema_js_1.createTableSchema), async (req, res, next) => {
    try {
        const branchId = String(req.params.branchId);
        await assertBranchAccess(req, branchId, true);
        const { code, capacity } = req.body;
        const existing = await prisma_js_1.prisma.diningTable.findUnique({
            where: {
                branchId_code: {
                    branchId,
                    code,
                },
            },
            select: { id: true },
        });
        if (existing) {
            throw (0, errors_js_1.conflict)(`Table "${code}" already exists in this branch`);
        }
        const table = await prisma_js_1.prisma.diningTable.create({
            data: {
                branchId,
                code,
                capacity,
            },
        });
        res.status(201).json({ table });
    }
    catch (err) {
        next(err);
    }
});
/**
 * PATCH /api/tables/:tableId
 * Updates table code or capacity.
 */
router.patch("/tables/:tableId", (0, validate_middleware_js_1.validate)(tableBooking_schema_js_1.updateTableSchema), async (req, res, next) => {
    try {
        const tableId = String(req.params.tableId);
        const existing = await prisma_js_1.prisma.diningTable.findUnique({
            where: { id: tableId },
        });
        if (!existing) {
            throw (0, errors_js_1.notFound)("Dining table not found");
        }
        await assertBranchAccess(req, existing.branchId, true);
        const { code, capacity } = req.body;
        if (code && code !== existing.code) {
            const duplicate = await prisma_js_1.prisma.diningTable.findUnique({
                where: {
                    branchId_code: {
                        branchId: existing.branchId,
                        code,
                    },
                },
                select: { id: true },
            });
            if (duplicate) {
                throw (0, errors_js_1.conflict)(`Table "${code}" already exists in this branch`);
            }
        }
        const table = await prisma_js_1.prisma.diningTable.update({
            where: { id: tableId },
            data: {
                ...(code !== undefined ? { code } : {}),
                ...(capacity !== undefined ? { capacity } : {}),
            },
        });
        res.json({ table });
    }
    catch (err) {
        next(err);
    }
});
/**
 * GET /api/branches/:branchId/bookings
 * Lists bookings for a branch, optionally filtered by status or date (YYYY-MM-DD).
 */
router.get("/branches/:branchId/bookings", async (req, res, next) => {
    try {
        const branchId = String(req.params.branchId);
        await assertBranchAccess(req, branchId);
        const statusParam = typeof req.query.status === "string" &&
            Object.values(client_1.BookingStatus).includes(req.query.status)
            ? req.query.status
            : undefined;
        const dateParam = typeof req.query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
            ? req.query.date
            : undefined;
        let dateFilter;
        if (dateParam) {
            // Asia/Dhaka (+06:00) day window
            const dayStart = new Date(`${dateParam}T00:00:00+06:00`);
            const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
            dateFilter = { gte: dayStart, lt: dayEnd };
        }
        const bookings = await prisma_js_1.prisma.booking.findMany({
            where: {
                branchId,
                ...(statusParam ? { status: statusParam } : {}),
                ...(dateFilter ? { startAt: dateFilter } : {}),
            },
            include: {
                table: {
                    select: {
                        id: true,
                        code: true,
                        capacity: true,
                    },
                },
            },
            orderBy: { startAt: "desc" },
        });
        res.json({ bookings });
    }
    catch (err) {
        next(err);
    }
});
/**
 * POST /api/branches/:branchId/bookings
 * Creates a phone booking with default 90-minute duration and strict 409 overlap check.
 */
router.post("/branches/:branchId/bookings", (0, validate_middleware_js_1.validate)(tableBooking_schema_js_1.createBookingSchema), async (req, res, next) => {
    try {
        const branchId = String(req.params.branchId);
        await assertBranchAccess(req, branchId, true);
        const { tableId, customerName, customerPhone, startAt: rawStart, endAt: rawEnd, feeAmount, feeType, } = req.body;
        const table = await prisma_js_1.prisma.diningTable.findUnique({
            where: { id: tableId },
        });
        if (!table || table.branchId !== branchId) {
            throw (0, errors_js_1.notFound)("Dining table not found in this branch");
        }
        const startAt = new Date(rawStart);
        const endAt = rawEnd
            ? new Date(rawEnd)
            : new Date(startAt.getTime() + 90 * 60 * 1000);
        // Strict overlap check against active bookings (BOOKED or SEATED)
        const overlapping = await prisma_js_1.prisma.booking.findFirst({
            where: {
                tableId,
                status: { in: [client_1.BookingStatus.BOOKED, client_1.BookingStatus.SEATED] },
                startAt: { lt: endAt },
                endAt: { gt: startAt },
            },
        });
        if (overlapping) {
            throw (0, errors_js_1.conflict)(`Table ${table.code} is already ${overlapping.status.toLowerCase()} for ${overlapping.customerName} during an overlapping time window.`);
        }
        const booking = await prisma_js_1.prisma.booking.create({
            data: {
                branchId,
                tableId,
                customerName,
                customerPhone,
                startAt,
                endAt,
                feeAmount: feeAmount ?? null,
                feeType: feeAmount ? feeType : null,
                status: client_1.BookingStatus.BOOKED,
            },
            include: {
                table: {
                    select: {
                        id: true,
                        code: true,
                        capacity: true,
                    },
                },
            },
        });
        res.status(201).json({ booking });
    }
    catch (err) {
        next(err);
    }
});
/**
 * PATCH /api/bookings/:bookingId/status
 * Transitions booking status (BOOKED -> SEATED -> COMPLETED, or -> CANCELLED).
 */
router.patch("/bookings/:bookingId/status", (0, validate_middleware_js_1.validate)(tableBooking_schema_js_1.updateBookingStatusSchema), async (req, res, next) => {
    try {
        const bookingId = String(req.params.bookingId);
        const nextStatus = req.body.status;
        const existing = await prisma_js_1.prisma.booking.findUnique({
            where: { id: bookingId },
            include: {
                table: {
                    select: { id: true, code: true, capacity: true },
                },
            },
        });
        if (!existing) {
            throw (0, errors_js_1.notFound)("Booking not found");
        }
        await assertBranchAccess(req, existing.branchId);
        const allowed = VALID_BOOKING_TRANSITIONS[existing.status];
        if (!allowed.includes(nextStatus)) {
            throw (0, errors_js_1.badRequest)(`Cannot transition booking from ${existing.status} to ${nextStatus}`);
        }
        const booking = await prisma_js_1.prisma.booking.update({
            where: { id: bookingId },
            data: { status: nextStatus },
            include: {
                table: {
                    select: { id: true, code: true, capacity: true },
                },
            },
        });
        res.json({ booking });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=tableBooking.routes.js.map