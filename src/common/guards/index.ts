import {
  CanActivate,
  ExecutionContext,
  Injectable,
  mixin,
  Type,
} from "@nestjs/common";
import { PrismaService } from "@/prisma/prisma.service";

export function PermissionsGuard(permissions: string[]): Type<CanActivate> {
  @Injectable()
  class PermissionsGuardMixin implements CanActivate {
    constructor(private prismaService: PrismaService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      const user = request.user;

      if (!user) {
        return false;
      }

      const userPermissions = user.role.permissions;

      if (!userPermissions) {
        return false;
      }
      return permissions.some((permission) =>
        userPermissions.includes(permission),
      );
    }
  }

  return mixin(PermissionsGuardMixin);
}

export function RoleGuard(roleId: number): Type<CanActivate> {
  @Injectable()
  class RoleGuardMixin implements CanActivate {
    constructor(private prismaService: PrismaService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      const user = request.user;

      const userData = await this.prismaService.user.findUnique({
        where: {
          id: user.userId,
        },
      });

      if (!userData) {
        return false;
      }

      return userData.roleId === roleId;
    }
  }

  return mixin(RoleGuardMixin);
}
