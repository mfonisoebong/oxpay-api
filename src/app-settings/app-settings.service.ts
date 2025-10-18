import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import axios, { AxiosInstance } from "axios";
import { STATUS_CODE } from "@/enums/status-codes";
import { errorParser, httpResponse } from "@/lib/utils";
import { LoggerService } from "@/logger/logger.service";
import { PrismaService } from "@/prisma/prisma.service";
import { AppSettingsSchemaType } from "./app-settings.schema";

@Injectable()
export class AppSettingsService {
  private quidaxAxios: AxiosInstance;

  constructor(
    private prisma: PrismaService,
    private loggerService: LoggerService,
    private configService: ConfigService,
  ) {
    this.quidaxAxios = axios.create({
      baseURL: this.configService.get("wallet.quidax.baseUrl"),
      headers: {
        Authorization: `Bearer ${this.configService.get("wallet.quidax.secretKey")}`,
      },
    });
  }

  async getAppSettings() {
    const settings = await this.prisma.appSettings.findFirst({
      select: {
        sellBenchmark: true,
        buyBenchmark: true,
      },
    });
    return httpResponse({ data: settings });
  }

  async updateAppSettings(data: AppSettingsSchemaType) {
    try {
      const settings = await this.prisma.appSettings.update({
        where: { id: 1 },
        data,
        select: {
          sellBenchmark: true,
          buyBenchmark: true,
        },
      });
      return httpResponse({ data: settings });
    } catch (e) {
      this.loggerService.error("Error updating app settings", e);
      return httpResponse({
        message: errorParser(e),
        code: STATUS_CODE.INTERNAL_SERVER_ERROR,
      });
    }
  }

  async getConversionRates() {
    const buyRate = await this.quidaxAxios({
      url: "/api/v1/users/me/swap_quotation",
      method: "POST",
      data: {
        from_currency: "ngn",
        to_currency: "usd",
        to_amount: "1",
      },
    }).then((res) => parseFloat(res.data.data.from_amount));

    const sellRate = await this.quidaxAxios({
      url: "/api/v1/users/me/swap_quotation",
      method: "POST",
      data: {
        from_currency: "usd",
        to_currency: "ngn",
        from_amount: "1",
      },
    }).then((res) => parseFloat(res.data.data.to_amount));

    return httpResponse({
      data: {
        buyRate,
        sellRate,
      },
    });
  }
}
