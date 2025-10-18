import { httpResponse } from "@/lib/utils";
import { PrismaService } from "@/prisma/prisma.service";
import { Injectable } from "@nestjs/common";
import { UserResource } from "./users.resources";
import { STATUS_CODE } from "@/enums/status-codes";
import { Prisma } from "generated/client";
import { MailService } from "@/mail/mail.service";
import { ProfileSchemaType } from "./users.schema";
import { AuthService } from "@/auth/auth.service";

@Injectable()
export class UsersService {
  constructor(
    private prismaService: PrismaService,
    private mailService: MailService,
    private authService: AuthService,
  ) {}

  async getAllUsers(query: any) {
    const page = query.page || 1;
    const limit = query.limit ? parseInt(query.limit) : 12;
    const skip = (page - 1) * limit;
    const search = query.search || null;
    const status = query.status || null;
    const roleId = query.roleId || null;

    const users = await this.prismaService.user.findMany({
      where: {
        ...(search && {
          OR: [
            { email: { contains: search, mode: "insensitive" } },
            { username: { contains: search, mode: "insensitive" } },
            { firstName: { contains: search, mode: "insensitive" } },
            { lastName: { contains: search, mode: "insensitive" } },
          ],
        }),
        ...(status && { status }),
        ...(roleId && { roleId: parseInt(roleId) }),
      },
      include: {
        role: true,
      },
      skip,
      take: limit,
    });
    const usersData = UserResource.collection(users);
    const total = await this.prismaService.user.count();
    const lastPage = Math.ceil(total / limit);
    const nextPage = page < lastPage ? page + 1 : null;
    const prevPage = page > 1 ? page - 1 : null;

    return httpResponse({
      data: {
        data: usersData,
        meta: {
          total,
          currentPage: page,
          perPage: limit,
          lastPage,
          nextPage,
          prevPage,
          from: skip + 1,
          to: skip + users.length,
        },
      },
    });
  }

  async getUserById(id: string) {
    const user = await this.prismaService.user.findUnique({
      where: { id: parseInt(id) },
      include: {
        role: true,
      },
    });
    if (!user) {
      return httpResponse({
        code: STATUS_CODE.NOT_FOUND,
        message: "User not found",
      });
    }
    return httpResponse({
      data: new UserResource(user).toJson(),
    });
  }

  async updateKycTierLevel(
    id: string,
    tierLevel: Prisma.UserGetPayload<true>["kycTierLevel"],
  ) {
    const user = await this.prismaService.user.update({
      where: { id: parseInt(id) },
      data: {
        kycTierLevel: tierLevel,
      },
    });

    await this.mailService.sendKycEmail(user);
  }

  async updateStatus(
    id: string,
    status: Prisma.UserGetPayload<true>["status"],
  ) {
    const user = await this.prismaService.user.update({
      where: { id: parseInt(id) },
      data: {
        status,
      },
    });
  }

  async updateProfile(id: string, data: ProfileSchemaType) {
    const prevUser = await this.prismaService.user.findUnique({
      where: { id: parseInt(id) },
    });

    const emailChanged = prevUser?.email !== data.email;

    const user = await this.prismaService.user.update({
      where: { id: parseInt(id) },
      data: {
        ...data,
        emailVerifiedAt: emailChanged ? null : prevUser?.emailVerifiedAt,
      },
      include: {
        role: true,
      },
    });

    if (emailChanged) {
      const otp = this.authService.generateOTP();
      await this.mailService.sendOTPEmail(data.email, otp, "signup");
    }

    return httpResponse({
      data: new UserResource(user).toJson(),
    });
  }
}
