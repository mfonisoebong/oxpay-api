import { Body, Controller, Post, Req, UseGuards,  UploadedFile, UseInterceptors  } from "@nestjs/common";
import { FileInterceptor } from '@nestjs/platform-express';
import { KycService } from "./kyc.service";
import { ZodValidationPipe } from "@/common/pipes/zod-validation.pipe";
import {
  Tier2VerificationSchema,
  Tier2VerificationSchemaType,
  Tier3VerificationSchema,
  Tier3VerificationSchemaType,
} from "./kyc.schema";
import { AuthGuard } from "@/auth/auth.guard";
import { KycGuard } from "./kyc.guard";
import { httpResponse } from "@/lib/utils";
import {memoryStorage  } from 'multer';


@Controller("kyc")
@UseGuards(AuthGuard)
export class KycController {
  constructor(private kycService: KycService) {}

  @Post("verification/tier-2")
  @UseGuards(KycGuard(["TIER_1"]))
  async verifyTier2(
    @Body(new ZodValidationPipe(Tier2VerificationSchema))
    body: Tier2VerificationSchemaType,
    @Req() req: any
  ) {
    if (body.type === "bvn") {
      await this.kycService.bvnKycTier2Verification(body, req.user);
    } else {
      await this.kycService.ninKycTier2Verification(body, req.user);
    }

    return httpResponse({ message: "KYC verification successful" });
  }

  @Post("verification/tier-3")
  @UseGuards(KycGuard(["TIER_2"]))
  @UseInterceptors(FileInterceptor('image', {
    storage: memoryStorage(),
    fileFilter(req, file, callback) {

      const fileTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!fileTypes.includes(file.mimetype)) {
        return callback(new Error('Invalid file type. Only JPEG and PNG are allowed.'), false);
      }

      if(file.size > 5 * 1024 * 1024) { 
        return callback(new Error('File size exceeds 5MB limit'), false);
      }
      callback(null, true);

    }
  }))
  async verifyTier3(
    @Body(new ZodValidationPipe(Tier3VerificationSchema))
    body: Tier3VerificationSchemaType,
    @Req() req: any,
    
  ) {
    if(body.type === 'international_passport'){
     await this.kycService.passportkycTier3Verification(body, req.user)
    }

    if(body.type === 'drivers_license'){
      await this.kycService.driversLicensekycTier3Verification(body, req.user)
    }

    return httpResponse({ message: "KYC verification successful" });
  }

  @Post("verification/tier-4")
  @UseGuards(KycGuard(["TIER_3"]))
  @UseInterceptors(FileInterceptor('image', {
    storage: memoryStorage(),
    fileFilter(req, file, callback) {

      const fileTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!fileTypes.includes(file.mimetype)) {
        return callback(new Error('Invalid file type. Only JPEG and PNG are allowed.'), false);
      }

      if(file.size > 5 * 1024 * 1024) { 
        return callback(new Error('File size exceeds 5MB limit'), false);
      }
      callback(null, true);

    }
  }))
  async verifyTier4(
    @Req() req: any,
    @UploadedFile() file: Express.Multer.File
  ) {
    if(file){
      await this.kycService.finalKycTier4Verification(file, req.user);
    }

    return httpResponse({ message: "KYC verification successful" });
  }
}
