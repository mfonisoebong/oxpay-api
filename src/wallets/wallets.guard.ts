import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcryptjs";
import { Observable } from "rxjs";
import { PrismaService } from "@/prisma/prisma.service";

@Injectable()
export class WalletsGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private prismaService: PrismaService,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user.transactionHash) {
      throw new ForbiddenException("You don't have a transaction pin yet");
    }

    const verifyTransactionPinHash = bcrypt.compareSync(
      request.body?.pin,
      user.transactionHash,
    );

    if (!verifyTransactionPinHash) {
      throw new ForbiddenException("Invalid transaction pin");
    }

    return true;
  }
}
