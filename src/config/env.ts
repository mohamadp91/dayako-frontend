import "server-only";

import { z } from "zod";

const origin = z.url().transform((value) => value.replace(/\/+$/, ""));

const envSchema = z.object({
  SITE_URL: origin,
  API_BASE_URL: origin,
  API_REQUEST_TIMEOUT_MS: z.coerce.number().int().min(500).max(60_000).default(8000),
  // live: call the Dayako backend. mock: fixtures (endpoints the backend lacks, offline work).
  API_MODE: z.enum(["live", "mock"]).default("live"),
  REVALIDATE_SECRET: z.string().min(32),
  ACCESS_COOKIE_NAME: z.string().min(1).default("access_token"),
  REFRESH_COOKIE_NAME: z.string().min(1).default("refresh_token"),
  CDN_ORIGIN: origin,
  UPLOAD_ORIGIN: origin,
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

export type Env = z.infer<typeof envSchema>;

let cached: Env | undefined;

/** Validates process.env once and fails with a readable list of problems. */
export function getEnv(): Env {
  if (cached) return cached;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment: ${problems}`);
  }
  cached = parsed.data;
  return cached;
}
