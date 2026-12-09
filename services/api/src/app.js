"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createApp = createApp;
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const helmet_1 = __importDefault(require("helmet"));
const errors_js_1 = require("./lib/errors.js");
const error_middleware_js_1 = require("./middleware/error.middleware.js");
const auth_routes_js_1 = __importDefault(require("./routes/auth.routes.js"));
const branch_routes_js_1 = __importDefault(require("./routes/branch.routes.js"));
const finance_routes_js_1 = __importDefault(require("./routes/finance.routes.js"));
const menu_routes_js_1 = __importDefault(require("./routes/menu.routes.js"));
const order_routes_js_1 = __importDefault(require("./routes/order.routes.js"));
const public_routes_js_1 = __importDefault(require("./routes/public.routes.js"));
const staff_routes_js_1 = __importDefault(require("./routes/staff.routes.js"));
const superAdmin_routes_js_1 = __importDefault(require("./routes/superAdmin.routes.js"));
const tableBooking_routes_js_1 = __importDefault(require("./routes/tableBooking.routes.js"));
const upload_routes_js_1 = __importStar(require("./routes/upload.routes.js"));
function createApp() {
    const app = (0, express_1.default)();
    app.use((0, helmet_1.default)({
        crossOriginResourcePolicy: { policy: "cross-origin" },
    }));
    const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000,http://localhost:3001")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);
    app.use((0, cors_1.default)({
        origin: allowedOrigins,
        credentials: true,
    }));
    app.use(express_1.default.json({ limit: "2mb" }));
    app.use("/uploads", express_1.default.static(upload_routes_js_1.UPLOADS_DIR));
    app.get("/health", (_req, res) => {
        res.json({ status: "ok", service: "restoflow-api" });
    });
    app.use("/api/auth", auth_routes_js_1.default);
    app.use("/api/public", public_routes_js_1.default);
    app.use("/api/super-admin", superAdmin_routes_js_1.default);
    app.use("/api/branches", branch_routes_js_1.default);
    app.use("/api/staff", staff_routes_js_1.default);
    app.use("/api/menu", menu_routes_js_1.default);
    app.use("/api/uploads", upload_routes_js_1.default);
    app.use("/api", tableBooking_routes_js_1.default);
    app.use("/api", order_routes_js_1.default);
    app.use("/api", finance_routes_js_1.default);
    app.use((_req, _res, next) => {
        next((0, errors_js_1.notFound)("Route not found"));
    });
    app.use(error_middleware_js_1.errorHandler);
    return app;
}
//# sourceMappingURL=app.js.map