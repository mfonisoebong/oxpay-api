import { z } from "zod";
import { WALLET_CURRENCIES } from "@/lib/constants";

export const SwapSchema = z.object({
  from: z.enum(WALLET_CURRENCIES, {
    required_error: "From currency is required",
  }),
  to: z.enum(WALLET_CURRENCIES, {
    required_error: "To currency is required",
  }),
  fromAmount: z
    .number({
      invalid_type_error: "Invalid from amount provided",
      required_error: "From amount is required",
    })
    .positive("Invalid from amount provided"),
  toAmount: z
    .number({
      invalid_type_error: "Invalid to amount provided",
      required_error: "To amount is required",
    })
    .positive("Invalid to amount provided"),
  pin: z.string(),
  remarks: z.string().nullable(),
});

export const SendSchema = z.object({
  currency: z.enum(WALLET_CURRENCIES, {
    required_error: "Currency is required",
  }),
  amount: z
    .number({
      invalid_type_error: "Invalid amount provided",
      required_error: "Amount is required",
    })
    .positive("Invalid amount provided"),
  pin: z.string(),
  remarks: z.string().nullable(),
  username: z.string(),
});

export const RateSchema = z.object({
  from: z.enum(WALLET_CURRENCIES, {
    required_error: "From currency is required",
  }),
  amount: z
    .number({
      invalid_type_error: "Invalid from amount provided",
      required_error: "From amount is required",
    })
    .positive("Invalid from amount provided"),
});

export const WithdrawSchema = z.object({
  currency: z.enum(WALLET_CURRENCIES, {
    required_error: "Currency is required",
    invalid_type_error: "Invalid currency provided",
  }),
  network: z.string().min(1, "Network is required"),
  recipientWalletAddress: z.string().min(1, "Recipient wallet is required"),
  amount: z
    .number({
      invalid_type_error: "Invalid amount provided",
    })
    .positive("Invalid amount provided"),
  remarks: z.string().nullable(),
  pin: z.string().min(1, "Transaction Pin is required"),
});

export const WithdrawRateSchema = z.object({
  currency: z.enum(WALLET_CURRENCIES, {
    required_error: "Currency is required",
    invalid_type_error: "Invalid currency provided",
  }),
  network: z.string().min(1, "Network is required"),
});

export type SwapSchemaType = z.infer<typeof SwapSchema>;
export type SendSchemaType = z.infer<typeof SendSchema>;
export type RateSchemaType = z.infer<typeof RateSchema>;
export type WithdrawSchemaType = z.infer<typeof WithdrawSchema>;
export type WithdrawRateSchemaType = z.infer<typeof WithdrawRateSchema>;
