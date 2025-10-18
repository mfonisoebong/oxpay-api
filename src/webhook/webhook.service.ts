import { Injectable, NotFoundException } from "@nestjs/common";
import { $Enums } from "generated/client";
import { generateTransactionReference } from "@/lib/utils";
import { MailService } from "@/mail/mail.service";
import { PrismaService } from "@/prisma/prisma.service";

@Injectable()
export class WebhookService {
  constructor(
    private prismaService: PrismaService,
    private mailService: MailService,
  ) {}

  private async getUser(quidaxId: string) {
    const user = await this.prismaService.user.findUnique({
      where: {
        quidaxId,
      },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }
    return user;
  }

  async handleWalletAddressGenerated(body: any) {
    const walletId = body.data.id;
    const userId = body.data.user.id as string;
    const user = await this.getUser(userId);

    const wallet = await this.prismaService.wallet.findUnique({
      where: {
        walletId: walletId as string,
      },
    });

    if (wallet) {
      return;
    }

    await this.prismaService.wallet.create({
      data: {
        walletId: walletId as string,
        userId: user.id,
        type: $Enums.WalletType.CRYPTO,
        provider: $Enums.WalletProvider.QUIDAX,
      },
    });
  }

  async handleDepositConfirmation(body: any) {
    const userId = body.data.user.id as string;
    const user = await this.getUser(userId);

    await this.prismaService.transaction.create({
      data: {
        userId: user.id,
        amount: parseFloat(body.data.amount),
        currency: body.data.currency,
        type: $Enums.TransactionType.DEPOSIT,
        metadata: body.data,
        trxId: generateTransactionReference(),
        description: "Incoming Deposit",
      },
    });
  }

  async handleDepositSuccessful(body: any) {
    const userId = body.data.user.id as string;
    const user = await this.getUser(userId);

    const transaction = await this.prismaService.transaction.findFirst({
      where: {
        metadata: {
          path: ["txid"],
          equals: body.data.txid,
        },
      },
    });

    if (!transaction) {
      throw new NotFoundException("Transaction not found");
    }

    await this.prismaService.transaction.update({
      where: { id: transaction.id },
      data: { status: $Enums.TransactionStatus.COMPLETED },
    });

    await this.mailService.sendDepositEmail(user, transaction);
  }

  async handleSwapReversed(body: any) {
    const transaction = await this.prismaService.transaction.findFirst({
      where: {
        metadata: {
          path: ["txid"],
          equals: body.data.txid,
        },
      },
    });

    await this.prismaService.transaction.update({
      where: {
        id: transaction?.id,
      },
      data: {
        status: "REVERSED",
      },
    });
  }

  async handleSwapSuccessful(body: any) {
    const transaction = await this.prismaService.transaction.findFirst({
      where: {
        metadata: {
          path: ["txid"],
          equals: body.data.txid,
        },
      },
    });
    await this.prismaService.transaction.update({
      where: {
        id: transaction?.id,
      },
      data: {
        status: "COMPLETED",
      },
    });
  }
}
