import { Controller, Get } from "@nestjs/common";

@Controller("")
export class HealthController {
  @Get("")
  checkHealth() {
    return {
      message: "Welcome to Oxpay API",
    };
  }
}
