import { NextResponse, type NextRequest } from "next/server";

import { API_PREFIX } from "@/config/site";
import { PROTECTED_PREFIXES, ROUTES } from "@/config/routes";
import { parseSetCookie } from "@/lib/auth/set-cookie";

// Next.js 16 calls this file "proxy" (it was "middleware" before). Keep the rename in this one file.
const ACCESS_COOKIE = process.env.ACCESS_COOKIE_NAME ?? "access_token";
const REFRESH_COOKIE = process.env.REFRESH_COOKIE_NAME ?? "refresh_token";
const API_ORIGIN = (process.env.API_BASE_URL ?? "").replace(/\/+$/, "");
const REFRESH_TIMEOUT_MS = 5000;

const isProtected = (pathname: string) =>
  PROTECTED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

function toLogin(request: NextRequest, clear: boolean): NextResponse {
  const { pathname, search } = request.nextUrl;
  const login = new URL(ROUTES.login, request.url);
  login.searchParams.set("next", `${pathname}${search}`);
  const response = NextResponse.redirect(login);
  if (clear) {
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
  }
  return response;
}

/** Exchanges the refresh cookie for new session cookies (rotating refresh tokens). */
async function refresh(refreshToken: string): Promise<ReturnType<typeof parseSetCookie>[] | null> {
  try {
    const response = await fetch(`${API_ORIGIN}${API_PREFIX}/auth/refresh`, {
      method: "POST",
      headers: { cookie: `${REFRESH_COOKIE}=${encodeURIComponent(refreshToken)}`, "x-lang": "fa" },
      cache: "no-store",
      signal: AbortSignal.timeout(REFRESH_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    return response.headers.getSetCookie().map(parseSetCookie);
  } catch {
    return null;
  }
}

export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;
  const requestId = request.headers.get("x-request-id") ?? crypto.randomUUID();
  const headers = new Headers(request.headers);
  headers.set("x-request-id", requestId);
  let issued: NonNullable<ReturnType<typeof parseSetCookie>>[] = [];

  if (isProtected(pathname)) {
    const hasAccess = request.cookies.has(ACCESS_COOKIE);
    const refreshToken = request.cookies.get(REFRESH_COOKIE)?.value;
    const isPrefetch = request.headers.has("next-router-prefetch");

    if (!hasAccess && !isPrefetch) {
      if (!refreshToken) return toLogin(request, false);
      const cookies = await refresh(refreshToken);
      if (!cookies) return toLogin(request, true);
      issued = cookies.filter((cookie): cookie is NonNullable<typeof cookie> => Boolean(cookie));
      // Let this very render see the new tokens.
      const jar = new Map(request.cookies.getAll().map((c) => [c.name, c.value]));
      for (const cookie of issued) jar.set(cookie.name, cookie.value);
      headers.set("cookie", [...jar].map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("; "));
    }
  }

  const response = NextResponse.next({ request: { headers } });
  response.headers.set("x-request-id", requestId);
  for (const cookie of issued) {
    response.cookies.set(cookie.name, cookie.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      ...(cookie.maxAge === undefined ? {} : { maxAge: cookie.maxAge }),
    });
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|fonts|images|icon.svg|favicon.ico).*)"],
};
