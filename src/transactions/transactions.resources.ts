import { $Enums, Prisma } from "generated/client";
import { JsonValue } from "generated/client/runtime/library";
import { ResourceInterface } from "@/common/interfaces/resource";
import { currencyFormatter } from "@/lib/utils";

type TransactionResourceType = {
  id: string;
  amount: string;
  amountInUsd: string | null;
  currency: string;
  user: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    displayName: string;
    username: string;
  };
  createdAt: string;
  updatedAt: string;
  status: $Enums.TransactionStatus;
  type: $Enums.TransactionType;
  wallet: $Enums.TransactionWalletType;
  metadata: JsonValue;
  trxId: string | null;
};

export class TransactionResource
  implements ResourceInterface<TransactionResourceType>
{
  constructor(
    public item: Prisma.TransactionGetPayload<{
      include: {
        user: true;
      };
    }>,
  ) {}

  toJson(): TransactionResourceType {
    return this.extractObject();
  }

  static collection(
    items: Prisma.TransactionGetPayload<{
      include: {
        user: true;
      };
    }>[],
  ): TransactionResourceType[] {
    const instance = new TransactionResource(items[0]);
    return items.map((item) => instance.extractObject(item));
  }

  extractObject(data?: typeof this.item): TransactionResourceType {
    if (!data) {
      return {
        id: this.item.id.toString(),
        amount: currencyFormatter(this.item.amount, this.item.currency),
        amountInUsd: this.item.amountInUsd
          ? currencyFormatter(this.item.amountInUsd, "$")
          : null,
        currency: this.item.currency,
        user: {
          id: this.item.user.id.toString(),
          email: this.item.user.email,
          firstName: this.item.user.firstName,
          lastName: this.item.user.lastName,
          displayName: this.item.user.firstName
            ? `${this.item.user.firstName} ${this.item.user.lastName}`
            : this.item.user.username,
          username: this.item.user.username,
        },
        trxId: this.item.trxId,
        createdAt: new Intl.DateTimeFormat("en-US", {
          dateStyle: "long",
          timeStyle: "short",
        }).format(this.item.createdAt),
        updatedAt: new Intl.DateTimeFormat("en-US", {
          dateStyle: "long",
          timeStyle: "short",
        }).format(this.item.updatedAt),
        status: this.item.status,
        metadata: this.item.metadata,
        type: this.item.type,
        wallet: this.item.wallet,
      };
    }

    return {
      id: data.id.toString(),
      amount: currencyFormatter(data.amount, data.currency),
      amountInUsd: data.amountInUsd
        ? currencyFormatter(data.amountInUsd, "$")
        : null,
      currency: data.currency,
      trxId: data.trxId,
      type: data.type,
      user: {
        id: data.user.id.toString(),
        email: data.user.email,
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        displayName: data.user.firstName
          ? `${data.user.firstName} ${data.user.lastName}`
          : data.user.username,
        username: data.user.username,
      },
      createdAt: new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
        timeStyle: "short",
      }).format(data.createdAt),
      updatedAt: new Intl.DateTimeFormat("en-US", {
        dateStyle: "long",
        timeStyle: "short",
      }).format(data.updatedAt),
      status: data.status,
      metadata: data.metadata,
      wallet: data.wallet,
    };
  }
}
