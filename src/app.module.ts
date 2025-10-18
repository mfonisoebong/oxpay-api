import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { JwtModule } from "@nestjs/jwt";
import { AuthModule } from "./auth/auth.module";
import { PrismaService } from "./prisma/prisma.service";
import { MailService } from "./mail/mail.service";
import mailConfig from "./config/mail.config";
import { HealthModule } from "./health/health.module";
import { KycModule } from "./kyc/kyc.module";
import { UsersModule } from "./users/users.module";
import { WebhookModule } from "./webhook/webhook.module";
import { WalletsModule } from "./wallets/wallets.module";
import walletConfig from "./config/wallet.config";
import { ThrottlerModule } from "@nestjs/throttler";
import { AppSettingsModule } from './app-settings/app-settings.module';
import { LoggerModule } from './logger/logger.module';
import { TransactionsModule } from './transactions/transactions.module';

const THROTTLE_LIMIT = 15;
const THROTTLE_TTL = 60000;

@Module({
  imports: [
    ThrottlerModule.forRoot({
      throttlers: [
        {
          // Rate limit 15 requests per minute
          ttl: THROTTLE_TTL,
          limit: THROTTLE_LIMIT,
        },
      ],
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      load: [mailConfig, walletConfig],
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: "1d" },
    }),
    AuthModule,
    HealthModule,
    KycModule,
    UsersModule,
    WebhookModule,
    WalletsModule,
    AppSettingsModule,
    LoggerModule,
    TransactionsModule,
  ],
  providers: [PrismaService, MailService],
})
export class AppModule {}
