import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { Request } from "express";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import { AuthGuard } from "./auth.guard";
import {
  confirmResetSchema,
  resetPasswordSchema,
  signinSchema,
  signupSchema,
  TransactionPinSchema,
  verifyEmailSchema,
} from "./auth.schema";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post("signup")
  async signup(
    @Body(new ZodValidationPipe(signupSchema))
    body,
  ) {
    return this.authService.signup(body);
  }

  @Post("signin")
  async signin(
    @Body(new ZodValidationPipe(signinSchema))
    body: {
      emailOrUsername: string;
      password: string;
    },
    @Req() req: Request,
  ) {
    const deviceInfo = req.headers["user-agent"] || "unknown device";
    return this.authService.signin(
      body.emailOrUsername,
      body.password,
      deviceInfo,
    );
  }

  @Post("resend-email-verification")
  @UseGuards(AuthGuard)
  async resendEmailVerification(@Req() req: any) {
    return this.authService.resendEmailVerification(req.user);
  }

  @Post("create-transaction-pin")
  @UseGuards(AuthGuard)
  async createTransactionPin(
    @Body(new ZodValidationPipe(TransactionPinSchema))
    body,
    @Req() req: any,
  ) {
    return this.authService.createTransactionPin(req.user, body);
  }

  @Get("user")
  @UseGuards(AuthGuard)
  async getUser(@Req() req: any) {
    return this.authService.getUser(req.user);
  }

  @Post("reset-password")
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema))
    body: { email: string },
  ) {
    return this.authService.initiatePasswordReset(body.email);
  }

  @Post("reset-password/confirm")
  async confirmReset(
    @Body(new ZodValidationPipe(confirmResetSchema))
    body: { email: string; otp: string; password: string },
  ) {
    return this.authService.resetPassword(body.email, body.otp, body.password);
  }

  @Post("verify-email")
  async verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailSchema))
    body: { email: string; otp: string },
  ) {
    return this.authService.verifyEmail(body.email, body.otp);
  }

  @Post("logout")
  @UseGuards(AuthGuard)
  async logout(@Req() req: any) {
    return this.authService.logout(req.user.id, req.headers["user-agent"]);
  }
}
