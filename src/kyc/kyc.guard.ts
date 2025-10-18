import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  mixin,
  Type,
} from "@nestjs/common";
import { Prisma } from "../../generated/client";
import { PrismaService } from "@/prisma/prisma.service";

export function KycGuard(
  tierLevels: Prisma.UserGetPayload<true>["kycTierLevel"][],
): Type<CanActivate> {
  @Injectable()
  class KycGuardMixin implements CanActivate {
    constructor(private prismaService: PrismaService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      const user = request.user;

      const userData = await this.prismaService.user.findUnique({
        where: {
          id: user.id,
        },
      });

      if (!userData) {
        throw new ForbiddenException("User not found");
      }

      const hasTier = tierLevels.includes(userData?.kycTierLevel);

      if (!hasTier) {
        throw new ForbiddenException("Insufficient KYC tier level");
      }
      return true;
    }
  }

  return mixin(KycGuardMixin);
}
