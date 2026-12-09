"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const errors_js_1 = require("../lib/errors.js");
const prisma_js_1 = require("../lib/prisma.js");
const auth_middleware_js_1 = require("../middleware/auth.middleware.js");
const validate_middleware_js_1 = require("../middleware/validate.middleware.js");
const staff_schema_js_1 = require("../schemas/staff.schema.js");
const router = (0, express_1.Router)();
router.use(auth_middleware_js_1.requireAuth, (0, auth_middleware_js_1.requireRole)(client_1.Role.ADMIN), auth_middleware_js_1.requireTenantScope);
const staffInclude = {
    branch: {
        select: {
            id: true,
            name: true,
            isArchived: true,
        },
    },
    user: {
        select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
        },
    },
};
/**
 * GET /api/staff
 * Lists all StaffProfile records for the tenant, filterable by branchId and type.
 */
router.get("/", async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const branchId = typeof req.query.branchId === "string" && req.query.branchId
            ? req.query.branchId
            : undefined;
        const type = req.query.type === client_1.StaffType.COUNTER || req.query.type === client_1.StaffType.GENERAL
            ? req.query.type
            : undefined;
        const staff = await prisma_js_1.prisma.staffProfile.findMany({
            where: {
                tenantId,
                ...(branchId ? { branchId } : {}),
                ...(type ? { type } : {}),
            },
            include: staffInclude,
            orderBy: { createdAt: "desc" },
        });
        res.json({ staff });
    }
    catch (err) {
        next(err);
    }
});
/**
 * POST /api/staff
 * Creates a COUNTER (with User login) or GENERAL (profile only) staff member.
 */
router.post("/", (0, validate_middleware_js_1.validate)(staff_schema_js_1.createStaffSchema), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const { branchId, type, avatarUrl, name, phone, homeAddress, designation, notes, email, password, } = req.body;
        const branch = await prisma_js_1.prisma.branch.findUnique({
            where: { id: branchId },
        });
        if (!branch) {
            throw (0, errors_js_1.notFound)("Target branch not found");
        }
        if (branch.tenantId !== tenantId) {
            throw (0, errors_js_1.forbidden)("Cannot assign staff to another tenant's branch");
        }
        if (branch.isArchived) {
            throw (0, errors_js_1.badRequest)("Cannot assign new staff to an archived branch");
        }
        let createdUserId;
        if (type === client_1.StaffType.COUNTER) {
            const existingUser = await prisma_js_1.prisma.user.findUnique({
                where: { email },
                select: { id: true },
            });
            if (existingUser) {
                throw (0, errors_js_1.conflict)(`An account with email "${email}" already exists`);
            }
            const passwordHash = await bcryptjs_1.default.hash(password, 12);
            const user = await prisma_js_1.prisma.user.create({
                data: {
                    tenantId,
                    branchId,
                    email,
                    passwordHash,
                    role: client_1.Role.COUNTER,
                    isActive: true,
                },
            });
            createdUserId = user.id;
        }
        const staff = await prisma_js_1.prisma.staffProfile.create({
            data: {
                tenantId,
                branchId,
                ...(createdUserId ? { userId: createdUserId } : {}),
                type,
                avatarUrl: avatarUrl || null,
                name,
                phone,
                homeAddress: homeAddress || null,
                designation: designation || null,
                notes: notes || null,
            },
            include: staffInclude,
        });
        res.status(201).json({ staff });
    }
    catch (err) {
        next(err);
    }
});
/**
 * PATCH /api/staff/:staffId
 * Updates profile fields, handles branch transfers without rewriting past orders,
 * and handles promotion (GENERAL -> COUNTER) or demotion (COUNTER -> GENERAL).
 */
router.patch("/:staffId", (0, validate_middleware_js_1.validate)(staff_schema_js_1.updateStaffSchema), async (req, res, next) => {
    try {
        const tenantId = req.user.tenantId;
        const staffId = String(req.params.staffId);
        const existing = await prisma_js_1.prisma.staffProfile.findUnique({
            where: { id: staffId },
            include: { user: true },
        });
        if (!existing) {
            throw (0, errors_js_1.notFound)("Staff profile not found");
        }
        if (existing.tenantId !== tenantId) {
            throw (0, errors_js_1.forbidden)("Cross-tenant staff access is forbidden");
        }
        const { branchId, type, avatarUrl, name, phone, homeAddress, designation, notes, isActive, email, password, } = req.body;
        const targetBranchId = branchId ?? existing.branchId;
        if (branchId && branchId !== existing.branchId) {
            const targetBranch = await prisma_js_1.prisma.branch.findUnique({
                where: { id: branchId },
            });
            if (!targetBranch) {
                throw (0, errors_js_1.notFound)("Target branch not found");
            }
            if (targetBranch.tenantId !== tenantId) {
                throw (0, errors_js_1.forbidden)("Cannot transfer staff to another tenant's branch");
            }
            if (targetBranch.isArchived) {
                throw (0, errors_js_1.badRequest)("Cannot transfer staff to an archived branch");
            }
        }
        const targetType = type ?? existing.type;
        let linkedUserId = existing.userId ?? undefined;
        if (targetType === client_1.StaffType.COUNTER) {
            if (existing.userId && existing.user) {
                // Reactivate if previously demoted, update branchId, and optionally update password/email
                const userUpdate = {
                    isActive: isActive ?? true,
                    branchId: targetBranchId,
                };
                if (email && email !== existing.user.email) {
                    const emailTaken = await prisma_js_1.prisma.user.findUnique({
                        where: { email },
                        select: { id: true },
                    });
                    if (emailTaken) {
                        throw (0, errors_js_1.conflict)(`An account with email "${email}" already exists`);
                    }
                    userUpdate.email = email;
                }
                if (password) {
                    userUpdate.passwordHash = await bcryptjs_1.default.hash(password, 12);
                }
                await prisma_js_1.prisma.user.update({
                    where: { id: existing.userId },
                    data: userUpdate,
                });
            }
            else {
                // Promoting GENERAL -> COUNTER for the first time: require email & password
                if (!email) {
                    throw (0, errors_js_1.badRequest)("Email is required when promoting GENERAL staff to COUNTER");
                }
                if (!password || password.length < 6) {
                    throw (0, errors_js_1.badRequest)("Password (min 6 characters) is required when promoting GENERAL staff to COUNTER");
                }
                const emailTaken = await prisma_js_1.prisma.user.findUnique({
                    where: { email },
                    select: { id: true },
                });
                if (emailTaken) {
                    throw (0, errors_js_1.conflict)(`An account with email "${email}" already exists`);
                }
                const passwordHash = await bcryptjs_1.default.hash(password, 12);
                const newUser = await prisma_js_1.prisma.user.create({
                    data: {
                        tenantId,
                        branchId: targetBranchId,
                        email,
                        passwordHash,
                        role: client_1.Role.COUNTER,
                        isActive: true,
                    },
                });
                linkedUserId = newUser.id;
            }
        }
        else if (targetType === client_1.StaffType.GENERAL && existing.userId) {
            // Demoting COUNTER -> GENERAL: revoke login while preserving historical orders
            await prisma_js_1.prisma.user.update({
                where: { id: existing.userId },
                data: { isActive: false },
            });
        }
        const updated = await prisma_js_1.prisma.staffProfile.update({
            where: { id: staffId },
            data: {
                branchId: targetBranchId,
                type: targetType,
                ...(linkedUserId ? { userId: linkedUserId } : {}),
                ...(avatarUrl !== undefined ? { avatarUrl: avatarUrl || null } : {}),
                ...(name !== undefined ? { name } : {}),
                ...(phone !== undefined ? { phone } : {}),
                ...(homeAddress !== undefined
                    ? { homeAddress: homeAddress || null }
                    : {}),
                ...(designation !== undefined
                    ? { designation: designation || null }
                    : {}),
                ...(notes !== undefined ? { notes: notes || null } : {}),
                ...(isActive !== undefined ? { isActive } : {}),
            },
            include: staffInclude,
        });
        res.json({ staff: updated });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=staff.routes.js.map