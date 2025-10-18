import { Module } from "@nestjs/common";
import { KycController } from "./kyc.controller";
import { KycService } from "./kyc.service";
import { PrismaService } from "@/prisma/prisma.service";
import { MailService } from "@/mail/mail.service";

@Module({
  controllers: [KycController],
  providers: [KycService, PrismaService, MailService],
})
export class KycModule {}
