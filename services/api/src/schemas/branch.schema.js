"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateBranchSchema = exports.createBranchSchema = void 0;
const zod_1 = require("zod");
exports.createBranchSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, "Branch name is required"),
    address: zod_1.z.string().trim().optional(),
    phone: zod_1.z.string().trim().optional(),
});
exports.updateBranchSchema = zod_1.z.object({
    name: zod_1.z.string().trim().min(2, "Branch name is required").optional(),
    address: zod_1.z.string().trim().optional(),
    phone: zod_1.z.string().trim().optional(),
});
//# sourceMappingURL=branch.schema.js.map