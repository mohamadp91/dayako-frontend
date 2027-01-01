import { ApiError } from "./api-error";
import { AppError } from "./app-error";
import type { ActionError } from "./result";

/** `t` resolves a key inside the `errors` namespace. */
export type ErrorTranslator = (key: string) => string;

const STATUS_TO_CODE: Record<number, string> = {
  401: "unauthorized",
  403: "forbidden",
  404: "notFound",
  429: "rateLimited",
};

/**
 * Converts any thrown value to the shape shown to users.
 * Backend errors keep their message; app errors use errors.json; unknown errors never leak `message`.
 */
export function mapError(error: unknown, t: ErrorTranslator): ActionError {
  if (error instanceof ApiError) {
    return { code: error.code, message: error.message, source: "api" };
  }
  if (error instanceof AppError) {
    return { code: error.code, message: t(error.code), source: "app" };
  }
  return { code: "unknown", message: t("unknown"), source: "app" };
}

export function codeForStatus(status: number): string {
  return STATUS_TO_CODE[status] ?? "unknown";
}
