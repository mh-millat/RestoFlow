import { Router, type Request } from "express";
import { BookingStatus, Role } from "@prisma/client";
import { badRequest, conflict, forbidden, notFound } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";
import {
  requireAuth,
  requireRole,
  requireTenantScope,
} from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createBookingSchema,
  createTableSchema,
  updateBookingStatusSchema,
  updateTableSchema,
} from "../schemas/tableBooking.schema.js";

const router = Router();

router.use(requireAuth, requireRole(Role.ADMIN, Role.COUNTER), requireTenantScope);

async function assertBranchAccess(
  req: Request,
  branchId: string,
  requireActive = false
) {
  const branch = await prisma.branch.findUnique({
    where: { id: branchId },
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
    throw badRequest(
      "Archived branches cannot accept new tables or bookings"
    );
  }

  return branch;
}

const VALID_BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  BOOKED: [BookingStatus.SEATED, BookingStatus.CANCELLED],
  SEATED: [BookingStatus.COMPLETED, BookingStatus.CANCELLED],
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

    const tables = await prisma.diningTable.findMany({
      where: { branchId },
      orderBy: { code: "asc" },
      include: {
        bookings: {
          where: {
            status: { in: [BookingStatus.BOOKED, BookingStatus.SEATED] },
          },
          orderBy: { startAt: "asc" },
        },
      },
    });

    const enriched = tables.map((table) => {
      const seatedBooking = table.bookings.find(
        (b) => b.status === BookingStatus.SEATED
      );
      const bookedBooking = table.bookings.find(
        (b) => b.status === BookingStatus.BOOKED
      );

      let liveStatus: "AVAILABLE" | "BOOKED" | "SEATED" = "AVAILABLE";
      if (seatedBooking) {
        liveStatus = "SEATED";
      } else if (bookedBooking) {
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
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/branches/:branchId/tables
 * Creates a dining table in the branch (409 if code already exists in branch).
 */
router.post(
  "/branches/:branchId/tables",
  validate(createTableSchema),
  async (req, res, next) => {
    try {
      const branchId = String(req.params.branchId);
      await assertBranchAccess(req, branchId, true);

      const { code, capacity } = req.body;

      const existing = await prisma.diningTable.findUnique({
        where: {
          branchId_code: {
            branchId,
            code,
          },
        },
        select: { id: true },
      });

      if (existing) {
        throw conflict(`Table "${code}" already exists in this branch`);
      }

      const table = await prisma.diningTable.create({
        data: {
          branchId,
          code,
          capacity,
        },
      });

      res.status(201).json({ table });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/tables/:tableId
 * Updates table code or capacity.
 */
router.patch(
  "/tables/:tableId",
  validate(updateTableSchema),
  async (req, res, next) => {
    try {
      const tableId = String(req.params.tableId);
      const existing = await prisma.diningTable.findUnique({
        where: { id: tableId },
      });

      if (!existing) {
        throw notFound("Dining table not found");
      }

      await assertBranchAccess(req, existing.branchId, true);

      const { code, capacity } = req.body;
      if (code && code !== existing.code) {
        const duplicate = await prisma.diningTable.findUnique({
          where: {
            branchId_code: {
              branchId: existing.branchId,
              code,
            },
          },
          select: { id: true },
        });
        if (duplicate) {
          throw conflict(`Table "${code}" already exists in this branch`);
        }
      }

      const table = await prisma.diningTable.update({
        where: { id: tableId },
        data: {
          ...(code !== undefined ? { code } : {}),
          ...(capacity !== undefined ? { capacity } : {}),
        },
      });

      res.json({ table });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * GET /api/branches/:branchId/bookings
 * Lists bookings for a branch, optionally filtered by status or date (YYYY-MM-DD).
 */
router.get("/branches/:branchId/bookings", async (req, res, next) => {
  try {
    const branchId = String(req.params.branchId);
    await assertBranchAccess(req, branchId);

    const statusParam =
      typeof req.query.status === "string" &&
      Object.values(BookingStatus).includes(req.query.status as BookingStatus)
        ? (req.query.status as BookingStatus)
        : undefined;

    const dateParam =
      typeof req.query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(req.query.date)
        ? req.query.date
        : undefined;

    let dateFilter: { gte: Date; lt: Date } | undefined;
    if (dateParam) {
      // Asia/Dhaka (+06:00) day window
      const dayStart = new Date(`${dateParam}T00:00:00+06:00`);
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      dateFilter = { gte: dayStart, lt: dayEnd };
    }

    const bookings = await prisma.booking.findMany({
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
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/branches/:branchId/bookings
 * Creates a phone booking with default 90-minute duration and strict 409 overlap check.
 */
router.post(
  "/branches/:branchId/bookings",
  validate(createBookingSchema),
  async (req, res, next) => {
    try {
      const branchId = String(req.params.branchId);
      await assertBranchAccess(req, branchId, true);

      const {
        tableId,
        customerName,
        customerPhone,
        startAt: rawStart,
        endAt: rawEnd,
        feeAmount,
        feeType,
      } = req.body;

      const table = await prisma.diningTable.findUnique({
        where: { id: tableId },
      });

      if (!table || table.branchId !== branchId) {
        throw notFound("Dining table not found in this branch");
      }

      const startAt = new Date(rawStart);
      const endAt = rawEnd
        ? new Date(rawEnd)
        : new Date(startAt.getTime() + 90 * 60 * 1000);

      // Strict overlap check against active bookings (BOOKED or SEATED)
      const overlapping = await prisma.booking.findFirst({
        where: {
          tableId,
          status: { in: [BookingStatus.BOOKED, BookingStatus.SEATED] },
          startAt: { lt: endAt },
          endAt: { gt: startAt },
        },
      });

      if (overlapping) {
        throw conflict(
          `Table ${table.code} is already ${overlapping.status.toLowerCase()} for ${overlapping.customerName} during an overlapping time window.`
        );
      }

      const booking = await prisma.booking.create({
        data: {
          branchId,
          tableId,
          customerName,
          customerPhone,
          startAt,
          endAt,
          feeAmount: feeAmount ?? null,
          feeType: feeAmount ? feeType : null,
          status: BookingStatus.BOOKED,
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
    } catch (err) {
      next(err);
    }
  }
);

/**
 * PATCH /api/bookings/:bookingId/status
 * Transitions booking status (BOOKED -> SEATED -> COMPLETED, or -> CANCELLED).
 */
router.patch(
  "/bookings/:bookingId/status",
  validate(updateBookingStatusSchema),
  async (req, res, next) => {
    try {
      const bookingId = String(req.params.bookingId);
      const nextStatus = req.body.status as BookingStatus;

      const existing = await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          table: {
            select: { id: true, code: true, capacity: true },
          },
        },
      });

      if (!existing) {
        throw notFound("Booking not found");
      }

      await assertBranchAccess(req, existing.branchId);

      const allowed = VALID_BOOKING_TRANSITIONS[existing.status];
      if (!allowed.includes(nextStatus)) {
        throw badRequest(
          `Cannot transition booking from ${existing.status} to ${nextStatus}`
        );
      }

      const booking = await prisma.booking.update({
        where: { id: bookingId },
        data: { status: nextStatus },
        include: {
          table: {
            select: { id: true, code: true, capacity: true },
          },
        },
      });

      res.json({ booking });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
