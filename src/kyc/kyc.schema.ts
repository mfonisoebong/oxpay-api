import { z } from "zod";

export const Tier2VerificationSchema = z.object({
  type: z.enum(["bvn", "nin"], {
    invalid_type_error: "Type is required",
    message: "Invalid type: Must be either bvn or nin",
  }),
  idNumber: z.string().min(1, "ID number is required"),
});

export const Tier3VerificationSchema = z
  .object({
    type: z.enum([
      "international_passport",
      "drivers_license",
      // "national_id",
      // "voters_card",
    ]),
    image: z.string().nullable().optional(),
    idNumber: z.string().nullable().optional(),
    dob: z.string().optional().nullable(),
    lga: z.string().optional().nullable(),
    state: z.string().optional().nullable(),
  })
  .refine((data) => {
    // if (data.type === "national_id") {
    //   return "idNumber" in data;
    // }

    if (
      data.type === "international_passport" ||
      data.type === "drivers_license"
    ) {
      return "image" in data;
    }

    if (data.type === "voters_card") {
      return (
        "dob" in data && "lga" in data && "state" in data && "idNumber" in data
      );
    }
    return true;
  });

export type Tier2VerificationSchemaType = z.infer<
  typeof Tier2VerificationSchema
>;

export type Tier3VerificationSchemaType = z.infer<
  typeof Tier3VerificationSchema
>;
