import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";

import { ROUTES } from "@/config/routes";
import { getMe } from "@/lib/api/endpoints/auth";
import { ApiError } from "@/lib/errors/api-error";
import { ForbiddenError } from "@/lib/errors/app-error";
import type { Role } from "@/config/permissions";

import { hasSessionCookie } from "./cookies";

/** Current user or null. Runs once per request (React cache). A 401 means "not logged in". */
export const getSession = cache(async () => {
  if (!(await hasSessionCookie())) return null;
  try {
    return await getMe();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

type RequireOptions = { next: string; roles?: readonly Role[] };

/** Server-only guard: call first in every protected page and action. */
export async function requireSession({ next, roles }: RequireOptions) {
  const session = await getSession();
  if (!session) redirect(`${ROUTES.login}?next=${encodeURIComponent(next)}`);
  if (roles && !roles.includes(session.role)) throw new ForbiddenError();
  return session;
}
