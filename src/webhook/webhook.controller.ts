import { Body, Controller, Post, Req } from "@nestjs/common";
import { SkipThrottle } from "@nestjs/throttler";
import { httpResponse } from "@/lib/utils";
import { WebhookService } from "./webhook.service";

@SkipThrottle()
@Controller("webhook")
export class WebhookController {
  constructor(private webhookService: WebhookService) {}

  @Post("/quidax")
  async handleQuidaxWebhook(@Body() body: any, @Req() request: any) {
    const event = body.event;

    if (event === "wallet.address.generated") {
      await this.webhookService.handleWalletAddressGenerated(body);
    }

    if (event === "deposit.transaction.confirmation") {
      await this.webhookService.handleDepositConfirmation(body);
    }

    if (event === "deposit.successful") {
      await this.webhookService.handleDepositSuccessful(body);
    }

    if (event === "swap_transaction.reversed") {
      await this.webhookService.handleSwapReversed(body);
    }

    if (event === "swap_transaction.completed") {
      await this.webhookService.handleSwapSuccessful(body);
    }

    return httpResponse({
      message: "Webhook received",
    });
  }
}
