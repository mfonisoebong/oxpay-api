import { $Enums, Prisma } from "generated/client";
import { ResourceInterface } from "@/common/interfaces/resource";

type TransactionResourceType = {
  id: string;
  amount: number;
  amountInUsd: number | null;
  currency: string;
  status: $Enums.TransactionStatus;
  type: $Enums.TransactionType;
  createdAt: Date;
  description: string | null;
  metadata: any;
  user: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    email: string;
    username: string;
  };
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
        amount: this.item.amount,
        currency: this.item.currency,
        status: this.item.status,
        type: this.item.type,
        createdAt: this.item.createdAt,
        amountInUsd: this.item.amountInUsd,
        description: this.item.description,
        metadata: this.item.metadata ? this.item.metadata : null,
        id: this.item.id.toString(),
        user: {
          id: this.item.user.id.toString(),
          firstName: this.item.user.firstName,
          lastName: this.item.user.lastName,
          email: this.item.user.email,
          username: this.item.user.username,
        },
      };
    }

    return {
      amount: data.amount,
      amountInUsd: data.amountInUsd,
      currency: data.currency,
      status: data.status,
      type: data.type,
      createdAt: data.createdAt,
      description: data.description,
      metadata: data.metadata ? data.metadata : null,
      id: data.id.toString(),
      user: {
        id: data.user.id.toString(),
        firstName: data.user.firstName,
        lastName: data.user.lastName,
        email: data.user.email,
        username: data.user.username,
      },
    };
  }
}
