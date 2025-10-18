import { Module } from "@nestjs/common";
import { WebhookController } from "./webhook.controller";
import { WebhookService } from "./webhook.service";
import { PrismaService } from "@/prisma/prisma.service";
import { MailService } from "@/mail/mail.service";

@Module({
  controllers: [WebhookController],
  providers: [WebhookService, PrismaService, MailService, PrismaService],
})
export class WebhookModule {}
