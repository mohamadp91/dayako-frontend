import "server-only";

import {
  otpRequestResultSchema,
  otpVerifyResultSchema,
  profileSchema,
} from "@/schemas/auth.schema";
import { z } from "zod";

import { apiGet, apiPost } from "../server-client";

export const requestOtp = (mobile: string) =>
  apiPost({ path: "/auth/otp/request", schema: otpRequestResultSchema, body: { mobile } }).then(
    (r) => r.data,
  );

/** Returns the raw Set-Cookie headers so the caller can re-set them on the site origin. */
export const verifyOtp = (mobile: string, code: string) =>
  apiPost({ path: "/auth/otp/verify", schema: otpVerifyResultSchema, body: { mobile, code } });

export const refreshSession = () =>
  apiPost({ path: "/auth/refresh", schema: z.unknown(), session: "refresh" });

export const logout = () =>
  apiPost({ path: "/auth/logout", schema: z.unknown(), session: "refresh" });

export const getMe = () =>
  apiGet({ path: "/me", schema: profileSchema, session: "access" }).then((r) => r.data);
