import "dotenv/config";
import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SUPER_ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error(
      "SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be set in .env before running seed."
    );
  }

  const passwordHash = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  const superAdmin = existing
    ? await prisma.user.update({
        where: { id: existing.id },
        data: {
          passwordHash,
          role: Role.SUPER_ADMIN,
          isActive: true,
          tenantId: null,
          branchId: null,
        },
      })
    : await prisma.user.create({
        data: {
          email,
          passwordHash,
          role: Role.SUPER_ADMIN,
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
