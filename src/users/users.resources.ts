import { ResourceInterface } from "@/common/interfaces/resource";
import { $Enums, Prisma } from "../../generated/client";

type UserResourceType = {
  id: string;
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
  createdAt: string;
};

export class UserResource implements ResourceInterface<UserResourceType> {
  constructor(
    public item: Prisma.UserGetPayload<{
      include: {
        role: true;
      };
    }>,
  ) {}

  toJson(): UserResourceType {
    return this.extractObject();
  }

  static collection(
    items: Prisma.UserGetPayload<{
      include: {
        role: true;
      };
    }>[],
  ): UserResourceType[] {
    const instance = new UserResource(items[0]);
    return items.map((item) => instance.extractObject(item));
  }
  extractObject(data?: typeof this.item): UserResourceType {
    if (!data) {
      return {
        id: this.item.id.toString(),
        email: this.item.email,
        username: this.item.username,
        emailVerifiedAt: this.item.emailVerifiedAt,
        firstName: this.item.firstName,
        lastName: this.item.lastName,
        kycTierLevel: this.item.kycTierLevel,
        status: this.item.status,
        createdAt: new Intl.DateTimeFormat("en-US", {
          dateStyle: "medium",
        }).format(this.item.createdAt),
        role: {
          id: this.item.role?.id.toString(),
          name: this.item.role?.name,
        },
        displayName: this.item.firstName
          ? `${this.item.firstName} ${this.item.lastName}`
          : this.item.username,
      };
    }

    return {
      id: data.id.toString(),
      email: data.email,
      username: data.username,
      emailVerifiedAt: data.emailVerifiedAt,
      firstName: data.firstName,
      lastName: data.lastName,
      kycTierLevel: data.kycTierLevel,
      status: data.status,
      createdAt: new Intl.DateTimeFormat("en-US", {
        dateStyle: "medium",
      }).format(data.createdAt),
      role: {
        id: data.role?.id.toString(),
        name: data.role?.name,
      },
      displayName: data.firstName
        ? `${data.firstName} ${data.lastName}`
        : data.username,
    };
  }
}
