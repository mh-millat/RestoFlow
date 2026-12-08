import cors from "cors";
import express from "express";
import helmet from "helmet";
import { notFound } from "./lib/errors.js";
import { errorHandler } from "./middleware/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import branchRoutes from "./routes/branch.routes.js";
import financeRoutes from "./routes/finance.routes.js";
import menuRoutes from "./routes/menu.routes.js";
import orderRoutes from "./routes/order.routes.js";
import publicRoutes from "./routes/public.routes.js";
import staffRoutes from "./routes/staff.routes.js";
import superAdminRoutes from "./routes/superAdmin.routes.js";
import tableBookingRoutes from "./routes/tableBooking.routes.js";
import uploadRoutes, { UPLOADS_DIR } from "./routes/upload.routes.js";

export function createApp() {
  const app = express();

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    })
  );

  const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000,http://localhost:3001")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    })
  );

  app.use(express.json({ limit: "2mb" }));
  app.use("/uploads", express.static(UPLOADS_DIR));

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "restoflow-api" });
  });

  app.use("/api/auth", authRoutes);
  app.use("/api/public", publicRoutes);
  app.use("/api/super-admin", superAdminRoutes);
  app.use("/api/branches", branchRoutes);
  app.use("/api/staff", staffRoutes);
  app.use("/api/menu", menuRoutes);
  app.use("/api/uploads", uploadRoutes);
  app.use("/api", tableBookingRoutes);
  app.use("/api", orderRoutes);
  app.use("/api", financeRoutes);

  app.use((_req, _res, next) => {
    next(notFound("Route not found"));
  });

  app.use(errorHandler);

  return app;
}
