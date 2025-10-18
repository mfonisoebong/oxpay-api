import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  InternalServerErrorException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { AUTH_ROLES } from "@/enums/auth";
import { httpResponse } from "@/lib/utils";
import { LoggerService } from "@/logger/logger.service";
import { WalletsService } from "@/wallets/wallets.service";
import { MailService } from "../mail/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import { ProfileResource } from "./auth.resources";
import { SignUpSchemaType, TransactionPinSchemaType } from "./auth.schema";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private mailService: MailService,
    private walletsService: WalletsService,
    private loggerService: LoggerService,
  ) {}

  public generateOTP(): string {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  async signup(data: SignUpSchemaType) {
    try {
      const existingUser = await this.prisma.user.findFirst({
        where: {
          OR: [{ email: data.email }, { username: data.username }],
        },
      });

      if (existingUser) {
        throw new BadRequestException("Email or username already exists");
      }

      const hashedPassword = await bcrypt.hash(data.password, 10);
      const otp = this.generateOTP();

      const user = await this.prisma.user.create({
        data: {
          firstName: data.firstName,
          lastName: data.lastName,
          email: data.email,
          username: data.username,
          password: hashedPassword,
          emailVerifiedAt: null,
          roleId: AUTH_ROLES.USER,
        },
        include: {
          role: true,
        },
      });

      await this.prisma.oTP.create({
        data: {
          userId: user.id,
          code: otp,
          type: "EMAIL",
          expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
        },
      });

      await this.mailService.sendOTPEmail(data.email, otp, "signup");

      const token = this.jwtService.sign({ userId: user.id });
      return httpResponse({
        data: { token, profile: new ProfileResource(user).toJson() },
      });
    } catch (err) {
      this.loggerService.error("Signup failed", err);
      throw new InternalServerErrorException("Signup failed");
    }
  }

  async signin(emailOrUsername: string, password: string, deviceInfo: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        OR: [{ email: emailOrUsername }, { username: emailOrUsername }],
      },
      include: {
        devices: true,
        role: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }

    if (!user.lockExpiry) {
      user.lockExpiry = new Date();
    }

    if (
      user.lockExpiry &&
      user.lockExpiry > new Date() &&
      user.roleId === AUTH_ROLES.USER
    ) {
      throw new UnauthorizedException("Account is locked. Try again later.");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException("Invalid credentials");
    }

    const existingDevice = user.devices.find(
      (d) => d.deviceInfo === deviceInfo,
    );
    if (
      !existingDevice &&
      user.devices.length > 0 &&
      user.roleId === AUTH_ROLES.USER
    ) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          lockExpiry: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        },
      });
      throw new UnauthorizedException(
        "New device detected. Account locked for 24 hours.",
      );
    }

    if (!existingDevice) {
      await this.prisma.device.create({
        data: {
          userId: user.id,
          deviceInfo,
        },
      });
    } else {
      await this.prisma.device.update({
        where: { id: existingDevice.id },
        data: { lastLogin: new Date() },
      });
    }

    const token = this.jwtService.sign({ userId: user.id });
    return httpResponse({
      data: { token, profile: new ProfileResource(user).toJson() },
    });
  }

  async logout(userId, deviceInfo: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { devices: true },
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    const device = user.devices.find((d) => d.deviceInfo === deviceInfo);
    if (device) {
      await this.prisma.device.delete({
        where: { id: device.id },
      });
    }

    return httpResponse({
      message: "Logged out successfully",
    });
  }

  async getUser(user) {
    return httpResponse({
      data: new ProfileResource(user).toJson(),
    });
  }

  async initiatePasswordReset(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException("User not found");
    }

    const otp = this.generateOTP();
    await this.prisma.oTP.create({
      data: {
        userId: user.id,
        code: otp,
        type: "PASSWORD",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    await this.mailService.sendOTPEmail(email, otp, "reset");
    return httpResponse({
      message: "Reset OTP sent to email",
    });
  }

  async resetPassword(email: string, otp: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });
    if (!user) {
      throw new BadRequestException("User not found");
    }

    const otpRecord = await this.prisma.oTP.findFirst({
      where: {
        userId: user.id,
        type: "PASSWORD",
        code: otp,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!otpRecord) {
      throw new BadRequestException("Invalid or expired OTP");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await this.prisma.user.update({
      where: { email },
      data: { password: hashedPassword },
    });

    await this.prisma.oTP.delete({
      where: { id: otpRecord.id },
    });

    return httpResponse({
      message: "Password reset successful",
    });
  }

  async verifyEmail(email: string, otp: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: { wallets: true },
    });
    if (!user) {
      throw new BadRequestException("User not found");
    }
    if (user.emailVerifiedAt) {
      throw new BadRequestException("Email already verified");
    }

    const otpRecord = await this.prisma.oTP.findFirst({
      where: {
        userId: user.id,
        code: otp,
        type: "EMAIL",
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!otpRecord) {
      throw new BadRequestException("Invalid or expired OTP");
    }

    if (!user.quidaxId) {
      await this.walletsService.createSubAccount(user);
    }

    const updatedUser = await this.prisma.user.update({
      where: { email },
      data: {
        emailVerifiedAt: new Date(),
        kycTierLevel: "TIER_1",
      },
    });

    await this.mailService.sendKycEmail(updatedUser);

    await this.prisma.oTP.delete({
      where: { id: otpRecord.id },
    });

    return httpResponse({
      message: "Email verification successful",
    });
  }

  async resendEmailVerification(user) {
    const otp = this.generateOTP();

    await this.prisma.oTP.create({
      data: {
        userId: user.id,
        code: otp,
        type: "EMAIL",
        expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      },
    });

    await this.mailService.sendOTPEmail(user.email, otp, "signup");

    return httpResponse({
      message: "Email verification OTP sent",
    });
  }

  async createTransactionPin(user, data: TransactionPinSchemaType) {
    const transactionHash = await bcrypt.hash(data.pin, 10);

    try {
      await this.prisma.user.update({
        data: {
          transactionHash,
        },
        where: { id: user.id, transactionHash: null },
      });

      return httpResponse({
        message: "Transaction PIN setup complete",
      });
    } catch (err) {
      if (err.meta && err.meta.cause) {
        throw new BadRequestException(
          "You cannot set transaction PIN more than once",
        );
      }

      throw new InternalServerErrorException("An error occured");
    }
  }
}
