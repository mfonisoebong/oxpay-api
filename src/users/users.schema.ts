import { z } from "zod";

export const UpdateKycTierSchema = z.object({
  kycTierLevel: z.enum(["TIER_0", "TIER_1", "TIER_2", "TIER_3", "TIER_4"], {
    invalid_type_error: "Invalid KYC tier type",
    required_error: "Tier level is required",
  }),
});

export const UpdateStatusSchema = z.object({
  status: z.enum(["ACTIVE", "SUSPENDED"], {
    invalid_type_error: "Invalid Status",
    required_error: "Status is required",
  }),
});

export const ProfileSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  username: z.string().min(1, { message: "Username is required" }),
});

export type UpdateKycTierSchemaType = z.infer<typeof UpdateKycTierSchema>;
export type UpdateStatusSchemaType = z.infer<typeof UpdateStatusSchema>;
export type ProfileSchemaType = z.infer<typeof ProfileSchema>;
