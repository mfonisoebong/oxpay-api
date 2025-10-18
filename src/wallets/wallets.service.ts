import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";
import {
  errorParser,
  generateTransactionReference,
  httpResponse,
} from "@/lib/utils";
import { LoggerService } from "@/logger/logger.service";
import { PrismaService } from "@/prisma/prisma.service";
import { TransactionResource } from "./wallet.resource";
import {
  RateSchemaType,
  SendSchemaType,
  SwapSchemaType,
  WithdrawRateSchemaType,
  WithdrawSchemaType,
} from "./wallet.schema";

@Injectable()
export class WalletsService {
  private quidaxAxios: AxiosInstance;

  constructor(
    private configService: ConfigService,
    private prismaService: PrismaService,
    private loggerService: LoggerService,
  ) {
    this.quidaxAxios = axios.create({
      baseURL: this.configService.get("wallet.quidax.baseUrl"),
      headers: {
        Authorization: `Bearer ${this.configService.get("wallet.quidax.secretKey")}`,
      },
    });
  }

  async createSubAccount(user) {
    try {
      const res = await this.quidaxAxios({
        url: "/api/v1/users",
        method: "POST",
        data: {
          email: user.email,
          first_name: user.firstName,
          last_name: user.lastName,
        },
      }).then((res) => res.data.data);

      await this.prismaService.user.update({
        where: {
          id: parseInt(user.id),
        },
        data: {
          quidaxId: res.id,
        },
      });
    } catch (err) {
      console.log(err);
      throw new InternalServerErrorException("Failed to create sub account");
    }
  }

  async balances(user) {
    try {
      const res = await this.quidaxAxios({
        url: `/api/v1/users/${user.quidaxId}/wallets`,
      }).then((res) => res.data.data);
      const data = res
        .filter((wallet) => wallet.is_crypto)
        .map((wallet) => ({
          id: wallet.id,
          name: wallet.name,
          balance: wallet.balance,
          currency: wallet.currency,
          convertedBalance: wallet.converted_balance,
          isCrypto: wallet.is_crypto,
          networks: wallet.networks,
          depositAddress: wallet.deposit_address,
          destinationTag: wallet.destination_tag,
        }));

      return httpResponse({
        data,
        message: "Wallets fetched successfully",
      });
    } catch (err) {
      this.loggerService.error("Failed to fetch wallets", err);
      throw new InternalServerErrorException("Failed to fetch wallets");
    }
  }

  async getWallet(user, currency) {
    return await this.quidaxAxios({
      url: `/api/v1/users/${user.quidaxId}/wallets/${currency}`,
    }).then((res) => ({
      id: res.data.data.id,
      name: res.data.data.name,
      balance: res.data.data.balance,
      currency: res.data.data.currency,
      convertedBalance: res.data.data.converted_balance,
      isCrypto: res.data.data.is_crypto,
      networks: res.data.data.networks,
      depositAddress: res.data.data.deposit_address,
      destinationTag: res.data.data.destination_tag,
    }));
  }

  async recentTransactions(user) {
    const transactions = await this.prismaService.transaction.findMany({
      where: {
        userId: user.id,
      },
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 10,
    });

    const list = TransactionResource.collection(transactions);

    return httpResponse({
      message: "Transactions fetched successfully",
      data: list,
    });
  }

  async swap(user, data: SwapSchemaType) {
    try {
      const quotation = await this.quidaxAxios({
        url: `/api/v1/users/${user.quidaxId}/swap_quotation`,
        method: "POST",
        data: {
          from_currency: data.from,
          to_currency: data.to,
          from_amount: data.fromAmount,
        },
      }).then((res) => res.data);

      const confirmQuotation = await this.quidaxAxios({
        url: `/api/v1/users/${user.quidaxId}/swap_quotation/${quotation.data.id}/confirm`,
        method: "POST",
      }).then((res) => res.data);
      const fromAmountInUsd = await this.getUSDConversionRate(
        user,
        data.from,
        data.fromAmount,
      );
      const toAmountInUsd = await this.getUSDConversionRate(
        user,
        data.to,
        data.toAmount,
      );
      await this.prismaService.transaction.create({
        data: {
          userId: user.id,
          amount: data.fromAmount,
          status: "PENDING",
          currency: data.from,
          type: "SWAP",
          description: data.remarks,
          wallet: "CRYPTO",
          trxId: generateTransactionReference(),
          metadata: {
            txid: confirmQuotation.data.id,
            quidax: confirmQuotation.data,
            fromAmountInUsd,
            toAmountInUsd,
          },
        },
      });

      return httpResponse({
        message: "Swap transaction is being processed",
      });
    } catch (err) {
      console.log(err);
      this.loggerService.error("Failed to swap", err);
      throw new InternalServerErrorException("Failed to swap");
    }
  }

  async getUSDConversionRate(
    user,
    from: string,
    amount: number,
  ): Promise<number> {
    return this.quidaxAxios({
      url: `/api/v1/users/${user.quidaxId}/swap_quotation`,
      method: "POST",
      data: {
        from_currency: from,
        to_currency: "usd",
        from_amount: amount.toString(),
      },
    }).then((res) => res.data.data.quoted_price);
  }

  async getUSDRate(user, data: RateSchemaType) {
    try {
      const quotation = await this.getUSDConversionRate(
        user,
        data.from,
        data.amount,
      );

      return httpResponse({
        message: "Quotation fetched successfully",
        data: {
          price: quotation,
        },
      });
    } catch (err) {
      this.loggerService.error("Failed to fetch USD rate", err);
      throw new InternalServerErrorException("Failed to fetch USD rate");
    }
  }

  async send(user, data: SendSchemaType) {
    try {
      if (user.username === data.username.trim()) {
        throw new BadRequestException("You cannot send to yourself");
      }

      const receiver = await this.prismaService.user.findUnique({
        where: {
          username: data.username.trim(),
        },
      });

      if (!receiver) {
        throw new BadRequestException("Receiver not found");
      }

      const remarks =
        data.remarks ||
        `Transfer of ${data.amount} ${data.currency} to ${receiver.username}`;
      const reference = generateTransactionReference();

      const res = await this.quidaxAxios({
        url: `/api/v1/users/${user.quidaxId}/withdraws`,
        data: {
          currency: data.currency,
          amount: data.amount.toString(),
          transaction_note: remarks,
          narration: remarks,
          fund_uid: receiver.quidaxId,
          reference,
        },
        method: "POST",
      }).then((res) => res.data);

      if (res.status !== "status") {
        throw new InternalServerErrorException(
          "Failed to initiate send transaction",
        );
      }
      const amountInUsd = await this.getUSDConversionRate(
        user,
        data.currency,
        data.amount,
      );
      await this.prismaService.transaction.create({
        data: {
          userId: user.id,
          amount: data.amount,
          amountInUsd,
          status: "PENDING",
          currency: data.currency,
          type: "TRANSFER",
          trxId: reference,
          description: remarks,
          wallet: "CRYPTO",
          metadata: {
            quidax: res.data,
            recipientId: receiver.id,
          },
        },
      });

      return httpResponse({
        message: "Send transaction is being processed",
      });
    } catch (err) {
      console.log(err);
      this.loggerService.error("Failed to send transaction", err);
      throw new InternalServerErrorException(errorParser(err));
    }
  }

  async withdraw(user, data: WithdrawSchemaType) {
    try {
      const reference = generateTransactionReference();
      const remarks =
        data.remarks || `Withdrawal of ${data.amount} ${data.currency}`;
      const res = await this.quidaxAxios({
        url: `/api/v1/users/${user.quidaxId}/withdraws`,
        method: "POST",
        data: {
          currency: data.currency,
          amount: data.amount.toString(),
          narration: remarks,
          transaction_note: remarks,
          fund_uid: data.recipientWalletAddress,
          reference,
        },
      }).then((res) => res.data);
      const amountInUsd = await this.getUSDConversionRate(
        user,
        data.currency,
        data.amount,
      );
      await this.prismaService.transaction.create({
        data: {
          userId: user.id,
          amount: data.amount,
          amountInUsd,
          status: "PENDING",
          currency: data.currency,
          type: "WITHDRAWAL",
          metadata: {
            quidax: res.data,
          },
          trxId: reference,
          description: remarks,
          wallet: "CRYPTO",
        },
      });
    } catch (err) {
      this.loggerService.error("Failed to withdraw", err);
      console.log(err.response.data);
      throw new InternalServerErrorException("Failed to withdraw");
    }
  }

  async getWithdrawalFee(data: WithdrawRateSchemaType) {
    try {
      const res = await this.quidaxAxios({
        url: "/api/v1/fee",
        params: {
          ...data,
        },
      }).then((res) => res.data.data);
      return httpResponse({
        message: "Withdrawal fee fetched successfully",
        data: {
          fee: res.fee,
        },
      });
    } catch (e) {
      this.loggerService.error("Failed to fetch withdrawal fee", e);
      throw new InternalServerErrorException("Failed to fetch withdrawal fee");
    }
  }
}
