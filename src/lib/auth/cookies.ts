import "server-only";

import { cookies } from "next/headers";

import { getEnv } from "@/config/env";

import { parseSetCookie } from "./set-cookie";

/**
 * The Next.js server is the session proxy (docs/decisions.md D-003): cookies the backend issues are
 * re-set on the site origin as httpOnly, Path=/. Server Actions and Route Handlers only.
 */
export async function applyBackendCookies(setCookies: string[]): Promise<void> {
  const env = getEnv();
  const allowed = new Set([env.ACCESS_COOKIE_NAME, env.REFRESH_COOKIE_NAME]);
  const jar = await cookies();
  for (const header of setCookies) {
    const parsed = parseSetCookie(header);
    if (!parsed || !allowed.has(parsed.name)) continue;
    if (!parsed.value || parsed.maxAge === 0) {
      jar.delete(parsed.name);
      continue;
    }
    jar.set(parsed.name, parsed.value, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      ...(parsed.maxAge === undefined ? {} : { maxAge: parsed.maxAge }),
    });
  }
}

export async function clearSessionCookies(): Promise<void> {
  const env = getEnv();
  const jar = await cookies();
  jar.delete(env.ACCESS_COOKIE_NAME);
  jar.delete(env.REFRESH_COOKIE_NAME);
}

export async function hasSessionCookie(): Promise<boolean> {
  const env = getEnv();
  const jar = await cookies();
  return Boolean(jar.get(env.ACCESS_COOKIE_NAME)?.value ?? jar.get(env.REFRESH_COOKIE_NAME)?.value);
}
