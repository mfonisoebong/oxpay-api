import { Body, Controller, Get, Patch, UseGuards } from "@nestjs/common";
import { AuthGuard } from "@/auth/auth.guard";
import { PermissionsGuard } from "@/common/guards";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import {
  AppSettingsSchema,
  AppSettingsSchemaType,
} from "./app-settings.schema";
import { AppSettingsService } from "./app-settings.service";

@Controller("app-settings")
@UseGuards(AuthGuard, PermissionsGuard(["super:all", "app:settings"]))
export class AppSettingsController {
  constructor(private appSettingsService: AppSettingsService) {}

  @Get("")
  async getSettings() {
    return await this.appSettingsService.getAppSettings();
  }
  @Patch("")
  async updateSettings(
    @Body(new ZodValidationPipe(AppSettingsSchema)) body: AppSettingsSchemaType,
  ) {
    return await this.appSettingsService.updateAppSettings(body);
  }

  @Get("/rates")
  async getConversionRates() {
    return await this.appSettingsService.getConversionRates();
  }
}
