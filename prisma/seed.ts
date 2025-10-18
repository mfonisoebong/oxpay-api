import * as bcrypt from "bcryptjs";
import { PrismaClient } from "../generated/client";

async function main() {
  try {
    const prisma = new PrismaClient();

    await prisma.$connect();

    await prisma.role.createMany({
      data: [
        {
          name: "superadmin",
          permissions: ["super:all"],
        },
        {
          name: "user",
          permissions: ["app:services"],
        },
        {
          name: "manager",
          permissions: [
            "app:services",
            "app:users",
            "app:support",
            "app:settings",
          ],
        },
        {
          name: "support",
          permissions: ["app:services", "app:users", "app:support"],
        },
      ],
    });

    const hash = await bcrypt.hash("Newox$2019", 10);
    await prisma.user.createMany({
      data: [
        {
          email: "hello@getoxpay.com",
          password: hash,
          username: "admin",
          roleId: 1,
          emailVerifiedAt: new Date(),
          firstName: "Admin",
          lastName: "Admin",
        },
        {
          email: "testuser@localhost.com",
          password: hash,
          username: "testuser",
          roleId: 2,
          quidaxId: "53cbb15b-95a8-48b5-944a-cf3b50389b2b",
          emailVerifiedAt: new Date(),
          firstName: "Test",
          lastName: "User",
        },
      ],
    });
    await prisma.appSettings.create({
      data: {
        sellBenchmark: 10,
        buyBenchmark: 10,
      },
    });
    console.log("Seed completed");
  } catch (error) {
    console.log(error);
  }
}

main();
