"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const client_1 = require("@prisma/client");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma = new client_1.PrismaClient();
async function main() {
    const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.SUPER_ADMIN_PASSWORD;
    if (!email || !password) {
        throw new Error("SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be set in .env before running seed.");
    }
    const passwordHash = await bcryptjs_1.default.hash(password, 12);
    const existing = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
    });
    const superAdmin = existing
        ? await prisma.user.update({
            where: { id: existing.id },
            data: {
                passwordHash,
                role: client_1.Role.SUPER_ADMIN,
                isActive: true,
                tenantId: null,
                branchId: null,
            },
        })
        : await prisma.user.create({
            data: {
                email,
                passwordHash,
                role: client_1.Role.SUPER_ADMIN,
                isActive: true,
                tenantId: null,
                branchId: null,
            },
        });
    console.log(`Seeded SUPER_ADMIN account: ${superAdmin.email} (id: ${superAdmin.id})`);
}
main()
    .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed.js.map