import { Router } from "express";
import { notFound } from "../lib/errors.js";
import { prisma } from "../lib/prisma.js";

const router = Router();
const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

/**
 * GET /api/public/tenant/:identifier
 * Public branding endpoint accepting either MongoDB Tenant.id or subdomain.
 */
router.get("/tenant/:identifier", async (req, res, next) => {
  try {
    const rawIdentifier = req.params.identifier.trim();
    const isObjectId = OBJECT_ID_REGEX.test(rawIdentifier);

    const tenant = await prisma.tenant.findUnique({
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
      throw notFound("Restaurant tenant not found");
    }

    const activeBranchCount = await prisma.branch.count({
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
  } catch (err) {
    next(err);
  }
});

export default router;
