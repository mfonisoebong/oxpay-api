import { BadRequestException, Injectable } from "@nestjs/common";
import * as crypto from "crypto";
import { $Enums } from "generated/client";
import { STATUS_CODE } from "@/enums/status-codes";
import { httpResponse, paginatedData } from "@/lib/utils";
import { PrismaService } from "@/prisma/prisma.service";
import { TransactionResource } from "./transactions.resources";

@Injectable()
export class TransactionsService {
  constructor(private readonly prismaService: PrismaService) {}

  async getAllTransactions(query) {
    const total = await this.prismaService.transaction.count();
    const meta = paginatedData(query, total);
    const status = query.status || null;
    const currency = query.currency || null;

    const transactions = await this.prismaService.transaction.findMany({
      where: {
        ...(status && { status }),
        ...(currency && { currency }),
      },
      skip: meta.skip,
      take: meta.perPage,
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    const transactionsData = TransactionResource.collection(transactions);

    return httpResponse({
      data: {
        data: transactionsData,
        meta,
      },
    });
  }

  async getUserTransactions(query, user, wallet: $Enums.TransactionWalletType) {
    const total = await this.prismaService.transaction.count({
      where: {
        userId: user.id,
        wallet,
      },
    });
    const meta = paginatedData(query, total);
    const status = query.status || null;
    const currency = query.currency || null;

    const transactions = await this.prismaService.transaction.findMany({
      where: {
        ...(status && { status }),
        ...(currency && { currency }),
        userId: user.id,
        wallet,
      },
      skip: meta.skip,
      take: meta.perPage,
      include: {
        user: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    const transactionsData = TransactionResource.collection(transactions);
    return httpResponse({
      data: {
        data: transactionsData,
        meta,
      },
    });
  }

  async getTransactionById(id: string) {
    const transaction = await this.prismaService.transaction.findUnique({
      where: { id: parseInt(id) },
      include: {
        user: true,
      },
    });

    if (!transaction) {
      return httpResponse({
        code: STATUS_CODE.NOT_FOUND,
        message: "Transaction not found",
      });
    }

    const recipient =
      transaction?.metadata &&
      typeof transaction.metadata !== "string" &&
      typeof transaction.metadata !== "number" &&
      typeof transaction.metadata !== "boolean" &&
      "recipientId" in transaction?.metadata
        ? await this.prismaService.user.findUnique({
            where: {
              id: transaction.metadata.recipientId as number,
            },
            select: {
              username: true,
              firstName: true,
              lastName: true,
            },
          })
        : null;
    return httpResponse({
      data: {
        transaction: new TransactionResource(transaction).toJson(),
        recipient,
      },
    });
  }

  // ... existing code ...
  async exportToCSV(
    query?: any,
  ): Promise<{ filename: string; content: string }> {
    const from = new Date(query.from);
    const to = new Date(query.to);
    const toExclusive = new Date(to);
    toExclusive.setDate(toExclusive.getDate() + 1);

    if (
      Number.isNaN(from.getTime()) ||
      Number.isNaN(to.getTime()) ||
      from > to
    ) {
      throw new BadRequestException("Invalid date range");
    }
    const dateRangeFilter = {
      createdAt: { gte: from, lt: toExclusive },
    } as const;

    const transactions = await this.prismaService.transaction.findMany({
      include: {
        user: true,
      },
      where: dateRangeFilter,
      orderBy: {
        createdAt: "desc",
      },
    });

    // Define the columns you want to export
    const headers = [
      "ID",
      "Transaction ID",
      "User Email",
      "Amount",
      "Currency",
      "Status",
      "Created At",
      "Updated At",
    ];

    const rows: string[][] = transactions.map((t) => [
      String(t.id),
      t.trxId ?? "",
      t.user?.email ?? "",
      (t as any).amount?.toString?.() ?? String((t as any).amount ?? ""),
      (t as any).currency ?? "",
      (t as any).status ?? "",
      t.createdAt?.toISOString?.() ?? "",
      t.updatedAt?.toISOString?.() ?? "",
    ]);

    const content = this.buildCsv([headers, ...rows]);
    const filename = `transactions-${crypto.randomUUID()}.csv`;

    return { filename, content };
  }

  private buildCsv(data: string[][]): string {
    return (
      data.map((row) => row.map(this.csvEscape).join(",")).join("\r\n") + "\r\n"
    );
  }

  private csvEscape(value: string): string {
    if (value == null) return "";
    const str = String(value);
    const needsQuoting = /[",\r\n]/.test(str);
    const escaped = str.replace(/"/g, '""');
    return needsQuoting ? `"${escaped}"` : escaped;
  }
}
