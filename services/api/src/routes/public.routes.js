"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const errors_js_1 = require("../lib/errors.js");
const prisma_js_1 = require("../lib/prisma.js");
const router = (0, express_1.Router)();
const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;
/**
 * GET /api/public/tenant/:identifier
 * Public branding endpoint accepting either MongoDB Tenant.id or subdomain.
 */
router.get("/tenant/:identifier", async (req, res, next) => {
    try {
        const rawIdentifier = req.params.identifier.trim();
        const isObjectId = OBJECT_ID_REGEX.test(rawIdentifier);
        const tenant = await prisma_js_1.prisma.tenant.findUnique({
            where: isObjectId
                ? { id: rawIdentifier }
                : { subdomain: rawIdentifier.toLowerCase() },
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
        if (!tenant) {
            throw (0, errors_js_1.notFound)("Restaurant tenant not found");
        }
        const activeBranchCount = await prisma_js_1.prisma.branch.count({
            where: {
                tenantId: tenant.id,
                isArchived: false,
            },
        });
        res.json({
            tenant: {
                ...tenant,
                activeBranchCount,
            },
        });
    }
    catch (err) {
        next(err);
    }
});
exports.default = router;
//# sourceMappingURL=public.routes.js.map