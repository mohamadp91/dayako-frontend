import { z } from "zod";

import { normalizeDigits } from "@/lib/format/normalize-fa";

/** Iranian mobile in any common spelling -> 09xxxxxxxxx. Messages are keys in validation.json. */
export const mobileSchema = z
  .string()
  .transform((value) => normalizeDigits(value).replace(/[\s\-()]/g, ""))
  .transform((value) => value.replace(/^(\+98|0098|98)/, "0"))
  .pipe(z.string().regex(/^09\d{9}$/, "mobile"));

export const otpCodeSchema = z
  .string()
  .transform((value) => normalizeDigits(value).replace(/\s/g, ""))
  .pipe(z.string().regex(/^\d{6}$/, "otp"));

export const requestOtpSchema = z.object({ mobile: mobileSchema });
export const verifyOtpSchema = z.object({
  mobile: mobileSchema,
  code: otpCodeSchema,
  next: z.string().max(500).optional(),
});

export const otpRequestResultSchema = z.object({
  expiresInSeconds: z.number(),
  resendAfterSeconds: z.number(),
});
export const otpVerifyResultSchema = z
  .object({
    csrfToken: z.string(),
  })
  .passthrough();

export const profileSchema = z
  .object({
    id: z.string(),
    mobile: z.string(),
    firstName: z.string().nullable(),
    lastName: z.string().nullable(),
    role: z.enum(["customer", "admin", "support", "warehouse", "editor"]),
  })
  .passthrough();
