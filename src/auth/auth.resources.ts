import { ResourceInterface } from "@/common/interfaces/resource";
import { $Enums, Prisma } from "../../generated/client";

type ProfileResourceType = {
  firstName: string | null;
  lastName: string | null;
  email: string;
  username: string;
  kycTierLevel: $Enums.TierLevelType;
  role: {
    id?: string;
    name?: string;
  };
  emailVerifiedAt: Date | null;
  displayName: string;
  status: $Enums.StatusType;
  hasTransactionPin: boolean;
};

export class ProfileResource implements ResourceInterface<ProfileResourceType> {
  constructor(
    public item: Prisma.UserGetPayload<{
      include: {
        role: true;
      };
    }>,
  ) {}

  toJson(): ProfileResourceType {
    return this.extractObject();
  }

  extractObject(data?: typeof this.item): ProfileResourceType {
    if (!data) {
      return {
        email: this.item.email,
        username: this.item.username,
        emailVerifiedAt: this.item.emailVerifiedAt,
        firstName: this.item.firstName,
        lastName: this.item.lastName,
        kycTierLevel: this.item.kycTierLevel,
        status: this.item.status,
        role: {
          id: this.item.role?.id.toString(),
          name: this.item.role?.name,
        },
        displayName: this.item.firstName
          ? `${this.item.firstName} ${this.item.lastName}`
          : this.item.username,
        hasTransactionPin: !!this.item.transactionHash,
      };
    }

    return {
      email: data.email,
      username: data.username,
      emailVerifiedAt: data.emailVerifiedAt,
      firstName: data.firstName,
      lastName: data.lastName,
      kycTierLevel: data.kycTierLevel,
      status: data.status,
      role: {
        id: data.role?.id.toString(),
        name: data.role?.name,
      },
      displayName: data.firstName
        ? `${data.firstName} ${data.lastName}`
        : data.username,
      hasTransactionPin: !!data.transactionHash,
    };
  }
}
