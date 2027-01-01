import { ApiError } from "./api-error";

export const isApiNotFound = (error: unknown): boolean =>
  error instanceof ApiError && error.status === 404;
export const isInvalidCursor = (error: unknown): boolean =>
  error instanceof ApiError && error.code === "INVALID_CURSOR";

/** Resolves to null when the backend says 404, so pages can call notFound(). */
export async function orNull<T>(promise: Promise<T>): Promise<T | null> {
  try {
    return await promise;
  } catch (error) {
    if (isApiNotFound(error)) return null;
    throw error;
  }
}
