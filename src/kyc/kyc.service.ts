import { MailService } from "@/mail/mail.service";
import { BadRequestException, Injectable } from "@nestjs/common";
import axios, { AxiosInstance } from "axios";
import {
  Tier2VerificationSchemaType,
  Tier3VerificationSchemaType,
} from "./kyc.schema";
import { PrismaService } from "@/prisma/prisma.service";
import { Prisma } from "../../generated/client";

@Injectable()
export class KycService {
  private premblyAxios: AxiosInstance;

  constructor(
    private mailService: MailService,
    private prismaService: PrismaService,
  ) {
    this.premblyAxios = axios.create({
      baseURL: process.env.PREMBLY_IDENTITY_PASS_BASE_URL,
      headers: {
        "x-api-key": process.env.PREMBLY_IDENTITY_PASS_API_KEY,
      },
    });
  }

  async bvnKycTier2Verification(data: Tier2VerificationSchemaType, user) {
    const formData = new FormData();

    formData.append("number", data.idNumber);

    const bvnData = await this.premblyAxios({
      method: "POST",
      url: "/identitypass/verification/bvn_validation",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      data: formData,
    }).then((res) => res.data.data);

    const firstName = user?.firstName?.toLowerCase();
    const lastName = user?.lastName?.toLowerCase();

    if (
      firstName !== bvnData.firstName.toLowerCase() &&
      lastName !== bvnData.lastName.toLowerCase()
    ) {
      throw new Error("BVN verification failed");
    }

    await this.updateUserTierLevel(user, "TIER_2");
  }

  async ninKycTier2Verification(data: Tier2VerificationSchemaType, user) {
    const ninData = await this.premblyAxios({
      method: "POST",
      url: "/identitypass/verification/vnin",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      data: {
        number_nin: data.idNumber,
      },
    }).then((res) => res.data.nin_data);

    const firstName = user?.firstName?.toLowerCase();
    const lastName = user?.lastName?.toLowerCase();

    if (
      firstName !== ninData.firstname.toLowerCase() &&
      lastName !== ninData.surname.toLowerCase()
    ) {
      throw new BadRequestException("NIN verification failed");
    }

    await this.updateUserTierLevel(user, "TIER_2");
  }

  async passportkycTier3Verification(body: Tier3VerificationSchemaType, user) {
    const formData = new FormData();

    if (body.image) {
      formData.append("image", body.image);
    }

    try {
      const verificationData = await this.premblyAxios({
        method: "POST",
        url: "/identitypass/verification/national_passport_image",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        data: formData,
      }).then((res) => res.data.data);

      if (!user) {
        throw new BadRequestException("User not found");
      }

      const firstName = user?.firstName?.toLowerCase();
      const lastName = user?.lastName?.toLowerCase();

      if (
        firstName !== verificationData.first_name.toLowerCase() &&
        lastName !== verificationData.last_name.toLowerCase()
      ) {
        throw new BadRequestException("Passport verification failed");
      }

      await this.updateUserTierLevel(user, "TIER_3");
    } catch (err) {
      console.log(err.response);

      throw new BadRequestException("Passport verification failed", err);
    }
  }

  async driversLicensekycTier3Verification(
    body: Tier3VerificationSchemaType,
    user,
  ) {
    const formData = new FormData();

    if (body.image) {
      formData.append("image", body.image);
    }

    try {
      const verificationData = await this.premblyAxios({
        method: "POST",
        url: "/identitypass/verification/drivers_license/image",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
        data: formData,
      }).then((res) => res.data.data);

      if (!user) {
        throw new BadRequestException("User not found");
      }

      const firstName = user?.firstName?.toLowerCase();
      const lastName = user?.lastName?.toLowerCase();

      if (
        firstName !== verificationData.first_name.toLowerCase() &&
        lastName !== verificationData.last_name.toLowerCase()
      ) {
        throw new BadRequestException("Driver's license verification failed");
      }

      await this.updateUserTierLevel(user, "TIER_3");
    } catch (err) {
      console.log(err.response);

      throw new BadRequestException(
        "Driver's license verification failed",
        err,
      );
    }
  }

  async finalKycTier4Verification(file: Express.Multer.File, user) {}

  private async updateUserTierLevel(
    user,
    tierLevel: Prisma.UserGetPayload<true>["kycTierLevel"],
  ) {
    await this.mailService.sendKycEmail(user);
  }
}
