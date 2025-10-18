import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { LoggerService } from "@/logger/logger.service";
import { PrismaService } from "@/prisma/prisma.service";
import { WalletsController } from "./wallets.controller";
import { WalletsService } from "./wallets.service";

@Module({
  controllers: [WalletsController],
  providers: [WalletsService, ConfigService, PrismaService, LoggerService],
  exports: [WalletsService],
})
export class WalletsModule {}
