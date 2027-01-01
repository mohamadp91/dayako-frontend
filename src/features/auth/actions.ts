"use server";

import { redirect } from "next/navigation";

import { ROUTES } from "@/config/routes";
import { logout, refreshSession, requestOtp, verifyOtp } from "@/lib/api/endpoints/auth";
import { applyBackendCookies, clearSessionCookies } from "@/lib/auth/cookies";
import { safeNextPath } from "@/lib/auth/next-path";
import { safeAction } from "@/lib/errors/safe-action";
import { requestOtpSchema, verifyOtpSchema } from "@/schemas/auth.schema";
import { z } from "zod";

export const requestOtpAction = safeAction({
  name: "auth.requestOtp",
  schema: requestOtpSchema,
  handler: ({ mobile }) => requestOtp(mobile),
});

export const verifyOtpAction = safeAction({
  name: "auth.verifyOtp",
  schema: verifyOtpSchema,
  handler: async ({ mobile, code, next }) => {
    const { setCookies } = await verifyOtp(mobile, code);
    await applyBackendCookies(setCookies);
    redirect(safeNextPath(next)); // control flow; safeAction re-throws it untouched
  },
});

export const logoutAction = safeAction({
  name: "auth.logout",
  schema: z.object({}),
  handler: async () => {
    try {
      await logout();
    } finally {
      await clearSessionCookies(); // even if the backend call fails the browser session ends
    }
    redirect(ROUTES.home);
  },
});

/** Used by pages that detect an expired access token outside the proxy. */
export const refreshSessionAction = safeAction({
  name: "auth.refresh",
  schema: z.object({}),
  handler: async () => {
    const { setCookies } = await refreshSession();
    await applyBackendCookies(setCookies);
  },
});
