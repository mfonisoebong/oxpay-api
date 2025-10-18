import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@/auth/auth.guard";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import { KycGuard } from "@/kyc/kyc.guard";
import {
  RateSchema,
  RateSchemaType,
  SendSchema,
  SendSchemaType,
  SwapSchema,
  SwapSchemaType,
  WithdrawRateSchema,
  WithdrawRateSchemaType,
  WithdrawSchema,
  WithdrawSchemaType,
} from "./wallet.schema";
import { WalletsGuard } from "./wallets.guard";
import { WalletsService } from "./wallets.service";

@Controller("wallets")
@UseGuards(AuthGuard, KycGuard(["TIER_1", "TIER_2", "TIER_3", "TIER_4"]))
export class WalletsController {
  constructor(private walletsService: WalletsService) {}

  @Get("balances")
  async balances(@Req() req: any) {
    return await this.walletsService.balances(req.user);
  }

  @Get("/:currency")
  async getWallet(@Param("currency") currency: string, @Req() req: any) {
    return await this.walletsService.getWallet(req.user, currency);
  }

  @Get("transactions/recent")
  async recentTransactions(@Req() req: any) {
    return await this.walletsService.recentTransactions(req.user);
  }

  @Post("rate")
  async rate(
    @Body(new ZodValidationPipe(RateSchema))
    body: RateSchemaType,
    @Req() req: any,
  ) {
    return await this.walletsService.getUSDRate(req.user, body);
  }

  @UseGuards(WalletsGuard)
  @Post("send")
  async send(
    @Body(new ZodValidationPipe(SendSchema))
    body: SendSchemaType,
    @Req() req: any,
  ) {
    return await this.walletsService.send(req.user, body);
  }

  @UseGuards(WalletsGuard)
  @Post("swap")
  async swap(
    @Body(new ZodValidationPipe(SwapSchema))
    body: SwapSchemaType,
    @Req() req: any,
  ) {
    return await this.walletsService.swap(req.user, body);
  }

  @UseGuards(WalletsGuard)
  @Post("withdraw-crypto")
  async withdraw(
    @Body(new ZodValidationPipe(WithdrawSchema))
    body: WithdrawSchemaType,
    @Req() req: any,
  ) {
    return await this.walletsService.withdraw(req.user, body);
  }

  @Post("withdraw-fee")
  async withdrawRate(
    @Body(new ZodValidationPipe(WithdrawRateSchema))
    body: WithdrawRateSchemaType,
    @Req() req: any,
  ) {
    return await this.walletsService.getWithdrawalFee(body);
  }
}
