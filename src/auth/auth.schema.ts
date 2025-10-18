import { z } from "zod";

export const signupSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    username: z.string().min(3, "Username must be at least 3 characters"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const signinSchema = z.object({
  emailOrUsername: z.string(),
  password: z.string(),
});

export const verifyEmailSchema = z.object({
  email: z.string().email("Invalid email address"),
  otp: z.string().length(4, "OTP must be 4 digits"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Invalid email address"),
});

export const confirmResetSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    otp: z.string().length(4, "OTP must be 4 digits"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export const TransactionPinSchema = z
  .object({
    pin: z.string().min(4, "Pin must contain 4 numbers"),
    confirmPin: z.string(),
  })
  .refine(
    (data) => {
      return data.pin === data.confirmPin;
    },
    {
      message: "Pin and pin confirmation must be the same",
    },
  );

export type SignUpSchemaType = z.infer<typeof signupSchema>;

export type TransactionPinSchemaType = z.infer<typeof TransactionPinSchema>;
