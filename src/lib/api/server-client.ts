import "server-only";

import { cookies, headers } from "next/headers";
import { cache } from "react";
import { z } from "zod";

import { getEnv } from "@/config/env";
import { API_PREFIX } from "@/config/site";
import { successEnvelope, errorEnvelope } from "@/schemas/envelope.schema";
import { ApiError } from "@/lib/errors/api-error";
import {
  AppError,
  InvalidResponseError,
  NetworkError,
  NotFoundAppError,
  TimeoutError,
} from "@/lib/errors/app-error";
import { errorContext, logger } from "@/lib/logger/server-logger";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type Query = Record<string, string | number | boolean | undefined>;

export type RequestOptions<T> = {
  /** Path under API_BASE_URL, built from constants and validated parameters only. */
  path: string;
  schema: z.ZodType<T>;
  query?: Query;
  body?: unknown;
  /** access: forward the access cookie (and the CSRF token on writes). refresh: forward the refresh cookie. */
  session?: "none" | "access" | "refresh";
  tags?: string[];
  revalidate?: number | false;
  /** Health endpoints live outside the /api/v1 prefix. */
  unprefixed?: boolean;
  /** Backend endpoint does not exist yet: use the mock outside production. */
  pendingBackend?: boolean;
  idempotencyKey?: string;
};

export type ApiResult<T> = {
  data: T;
  meta: Record<string, unknown> | undefined;
  /** Raw Set-Cookie headers from the backend (session endpoints only). */
  setCookies: string[];
};

const REQUEST_ID_HEADER = "x-request-id";
const API_LANG = "fa";

async function currentRequestId(): Promise<string | undefined> {
  try {
    return (await headers()).get(REQUEST_ID_HEADER) ?? undefined;
  } catch {
    return undefined; // outside a request (build time)
  }
}

async function tryMock<T>(
  method: Method,
  options: RequestOptions<T>,
): Promise<ApiResult<T> | undefined> {
  if (process.env.NODE_ENV === "production") return undefined; // mock is excluded from production builds
  const { mockResponse } = await import("./mock");
  const hit = mockResponse(method, options.path, options.query ?? {});
  if (!hit) throw new NotFoundAppError();
  const parsed = options.schema.safeParse(hit.data);
  if (!parsed.success) throw new InvalidResponseError(parsed.error);
  return { data: parsed.data, meta: hit.meta, setCookies: [] };
}

function buildUrl(base: string, path: string, query?: Query): string {
  const url = new URL(`${base}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function cookieHeader(session: "none" | "access" | "refresh"): Promise<string | undefined> {
  if (session === "none") return undefined;
  const env = getEnv();
  const name = session === "access" ? env.ACCESS_COOKIE_NAME : env.REFRESH_COOKIE_NAME;
  const value = (await cookies()).get(name)?.value;
  return value ? `${name}=${encodeURIComponent(value)}` : undefined;
}

/** CSRF token for the current session, fetched once per request. Never reaches the browser. */
export const getCsrfToken = cache(async (): Promise<string> => {
  const { data } = await apiRequest("GET", {
    path: "/auth/csrf",
    schema: z.object({ csrfToken: z.string() }),
    session: "access",
  });
  return data.csrfToken;
});

async function once<T>(method: Method, options: RequestOptions<T>): Promise<ApiResult<T>> {
  const env = getEnv();
  const session = options.session ?? "none";
  const isRead = method === "GET";

  const requestHeaders: Record<string, string> = {
    accept: "application/json",
    "x-lang": API_LANG,
  };
  if (options.body !== undefined) requestHeaders["content-type"] = "application/json";
  // Reading headers() opts the page out of static rendering, so public cached reads skip it.
  const personalized = session !== "none" || !isRead;
  const requestId = personalized ? await currentRequestId() : undefined;
  if (requestId) requestHeaders[REQUEST_ID_HEADER] = requestId;
  const cookie = await cookieHeader(session);
  if (cookie) requestHeaders.cookie = cookie;
  if (session === "access" && !isRead) requestHeaders["x-csrf-token"] = await getCsrfToken();
  if (options.idempotencyKey) requestHeaders["idempotency-key"] = options.idempotencyKey;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), env.API_REQUEST_TIMEOUT_MS);

  let response: Response;
  try {
    response = await fetch(
      buildUrl(
        `${env.API_BASE_URL}${options.unprefixed ? "" : API_PREFIX}`,
        options.path,
        options.query,
      ),
      {
        method,
        headers: requestHeaders,
        body: options.body === undefined ? null : JSON.stringify(options.body),
        signal: controller.signal,
        ...(!personalized
          ? { next: { tags: options.tags ?? [], revalidate: options.revalidate ?? 60 } }
          : { cache: "no-store" as const }),
      },
    );
  } catch (error) {
    if (controller.signal.aborted) throw new TimeoutError(error);
    throw new NetworkError(error);
  } finally {
    clearTimeout(timer);
  }

  const raw: unknown = await response.json().catch(() => undefined);

  if (!response.ok) {
    const parsed = errorEnvelope.safeParse(raw);
    if (parsed.success) {
      throw new ApiError({
        status: response.status,
        code: parsed.data.code,
        message: parsed.data.message,
        ...(requestId ? { requestId } : {}),
      });
    }
    throw new AppError(response.status >= 500 ? "unknown" : "invalidResponse", {
      status: response.status,
    });
  }

  const parsed = successEnvelope(options.schema).safeParse(raw);
  if (!parsed.success) {
    logger.error("api.invalidResponse", {
      path: options.path,
      issues: parsed.error.issues.slice(0, 5),
    });
    throw new InvalidResponseError(parsed.error);
  }
  return {
    data: parsed.data.data,
    meta: parsed.data.meta,
    setCookies: response.headers.getSetCookie(),
  };
}

export async function apiRequest<T>(
  method: Method,
  options: RequestOptions<T>,
): Promise<ApiResult<T>> {
  const env = getEnv();
  if (env.API_MODE === "mock" || options.pendingBackend) {
    const mocked = await tryMock(method, options);
    if (mocked) return mocked;
  }
  try {
    return await once(method, options);
  } catch (error) {
    // One safe retry for idempotent reads on transient failures.
    const transient =
      error instanceof NetworkError ||
      error instanceof TimeoutError ||
      (error instanceof AppError && error.status !== undefined && error.status >= 500);
    if (method === "GET" && transient) {
      logger.warn("api.retry", { path: options.path, ...errorContext(error) });
      return once(method, options);
    }
    throw error;
  }
}

type Without<T> = Omit<RequestOptions<T>, "body">;
export const apiGet = <T>(options: Without<T>) => apiRequest("GET", options);
export const apiPost = <T>(options: RequestOptions<T>) => apiRequest("POST", options);
export const apiPatch = <T>(options: RequestOptions<T>) => apiRequest("PATCH", options);
export const apiPut = <T>(options: RequestOptions<T>) => apiRequest("PUT", options);
export const apiDelete = <T>(options: Without<T>) => apiRequest("DELETE", options);
