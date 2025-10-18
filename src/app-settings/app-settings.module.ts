import { Module } from "@nestjs/common";
import { LoggerService } from "@/logger/logger.service";
import { PrismaService } from "@/prisma/prisma.service";
import { AppSettingsController } from "./app-settings.controller";
import { AppSettingsService } from "./app-settings.service";

@Module({
  controllers: [AppSettingsController],
  providers: [AppSettingsService, PrismaService, LoggerService],
})
export class AppSettingsModule {}
