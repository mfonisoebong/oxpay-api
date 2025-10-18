import { Body, Controller, Get, Patch, Req, UseGuards } from "@nestjs/common";
import { UsersService } from "./users.service";
import { AuthGuard } from "@/auth/auth.guard";
import { PermissionsGuard } from "@/common/guards";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import { ProfileSchema, ProfileSchemaType, UpdateKycTierSchema, UpdateKycTierSchemaType, UpdateStatusSchema, UpdateStatusSchemaType } from "./users.schema";

@Controller("users")
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get("/")
  @UseGuards(PermissionsGuard(["super:all", "app:users"]))
  async getAllUsers(
    @Req() req: any,
  ) {
    return await this.usersService.getAllUsers(req.query);
  }

  @Get("/:id")
  @UseGuards(PermissionsGuard(["super:all", "app:users"]))
  async getUser(
    @Req() req: any,
  ) {
    return await this.usersService.getUserById(req.params.id);
  }

  @Patch("/:id/kyc-tier")
  @UseGuards(PermissionsGuard(["super:all", "app:users"]))
  async updateTierLevel(
    @Req() req: any,
    @Body(new ZodValidationPipe(UpdateKycTierSchema))
    body: UpdateKycTierSchemaType
    
  ) {
    return await this.usersService.updateKycTierLevel(req.params.id, body.kycTierLevel);
  }

  @Patch("/:id/status")
  @UseGuards(PermissionsGuard(["super:all", "app:users"]))
  async updateStatus(
    @Req() req: any,
    @Body(new ZodValidationPipe(UpdateStatusSchema))
    body: UpdateStatusSchemaType
    
  ) {
    return await this.usersService.updateStatus(req.params.id, body.status);
  }

  @Patch("/:id/profile")
  @UseGuards(PermissionsGuard(["super:all", "app:users"]))
  async updateProfile(
    @Req() req: any,
    @Body(new ZodValidationPipe(ProfileSchema))
    body: ProfileSchemaType
  ) {
    return await this.usersService.updateProfile(req.params.id, body);
  }
}