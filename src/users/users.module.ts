import { Module } from "@nestjs/common";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";
import { MailService } from "@/mail/mail.service";
import { PrismaService } from "@/prisma/prisma.service";
import { AuthService } from "@/auth/auth.service";
import { WalletsService } from "@/wallets/wallets.service";
import { LoggerService } from "@/logger/logger.service";

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    PrismaService,
    MailService,
    AuthService,
    WalletsService,
    LoggerService,
  ],
})
export class UsersModule {}
