import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as nodemailer from "nodemailer";
import * as handlebars from "handlebars";
import * as fs from "fs";
import * as path from "path";
import { PrismaService } from "@/prisma/prisma.service";
import { $Enums } from "generated/client";
import { currencyFormatter } from "@/lib/utils";

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get("mail.host"),
      port: this.configService.get("mail.port"),
      auth: {
        user: this.configService.get("mail.user"),
        pass: this.configService.get("mail.pass"),
      },
    });
  }

  async sendOTPEmail(email: string, otp: string, type: "signup" | "reset") {
    const template = this.getTemplatePath("otp");

    const title =
      type === "signup" ? "Complete Your Registration" : "Reset Your Password";
    const message =
      type === "signup"
        ? "Thank you for registering. Use the following code to verify your account:"
        : "Use the following code to reset your password:";

    const html = template({
      title,
      message,
      otp,
    });

    await this.transporter.sendMail({
      from: this.configService.get("mail.from"),
      to: email,
      subject: title,
      html,
    });
  }

  private getTemplatePath(
    templateName: string,
  ): HandlebarsTemplateDelegate<any> {
    const templatePath = path.join(
      process.cwd(),
      "templates",
      `${templateName}.hbs`,
    );
    if (!fs.existsSync(templatePath)) {
      throw new Error(`Template not found: ${templatePath}`);
    }
    handlebars.registerHelper("eq", function (a, b) {
      return a === b;
    });
    return handlebars.compile(fs.readFileSync(templatePath, "utf-8"));
  }

  async sendKycEmail(user: any) {
    const template = this.getTemplatePath("kyc");

    const html = template({
      user,
      tier: user.kycTierLevel.replaceAll("_", " "),
    });

    const subject: Record<$Enums.TierLevelType, string> = {
      TIER_0: "",
      TIER_1: " 🎉Welcome to Oxpay - Your Registration Was Successful!",
      TIER_2: "✅ You've Been Upgraded to Tier 2 on Oxpay",
      TIER_3: "🎉You're Now on Tier 3 - Higher Limits Unlocked!",
      TIER_4:
        " 🔓 Tier 4 Access Granted - Unlimited Transaction Limits Unlocked!",
    };

    await this.transporter.sendMail({
      from: this.configService.get("mail.from"),
      to: user.email,
      subject: subject[user.kycTierLevel],
      html,
    });
  }

  async sendDepositEmail(user, transaction) {
    const date = new Date(transaction.createdAt).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    const time = new Date(transaction.createdAt).toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "numeric",
    });
    const amount = currencyFormatter(transaction.amount);
    const template = this.getTemplatePath("deposit");

    const html = template({
      user,
      amount,
      reference: transaction.metadata.txid,
      date,
      time,
    });

    await this.transporter.sendMail({
      from: this.configService.get("mail.from"),
      to: user.email,
      subject: `💰 Deposit Successful - ${amount} Added to Your Naira Wallet`,
      html,
    });
  }
}
