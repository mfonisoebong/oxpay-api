import { Module } from "@nestjs/common";
import { TransactionsService } from "./transactions.service";
import { TransactionsController } from "./transactions.controller";
import { PrismaService } from "@/prisma/prisma.service";
import { LoggerService } from "@/logger/logger.service";

@Module({
  controllers: [TransactionsController],
  providers: [TransactionsService, PrismaService, LoggerService],
})
export class TransactionsModule {}
