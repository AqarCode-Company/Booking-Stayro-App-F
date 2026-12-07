import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address."));

export const registerBody = z.object({
  email,
  password: z.string().min(8, "Use at least 8 characters.").max(72),
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
});

export const loginBody = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(72),
});

export const refreshBody = z.object({
  refreshToken: z.string().min(10),
});

export const forgotPasswordBody = z.object({
  email,
});

export const resetPasswordBody = z.object({
  password: z.string().min(8, "Use at least 8 characters.").max(72),
});

export type RegisterBody = z.infer<typeof registerBody>;
export type LoginBody = z.infer<typeof loginBody>;
export type RefreshBody = z.infer<typeof refreshBody>;
export type ForgotPasswordBody = z.infer<typeof forgotPasswordBody>;
export type ResetPasswordBody = z.infer<typeof resetPasswordBody>;
