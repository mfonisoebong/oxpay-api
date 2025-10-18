import { Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { PrismaService } from "../prisma/prisma.service";
import { MailService } from "../mail/mail.service";
import { WalletsService } from "@/wallets/wallets.service";
import { LoggerService } from "@/logger/logger.service";

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    PrismaService,
    MailService,
    WalletsService,
    LoggerService,
  ],
})
export class AuthModule {}
