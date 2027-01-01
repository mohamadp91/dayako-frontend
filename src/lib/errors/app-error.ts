/** Codes that map 1:1 to keys in messages/fa/errors.json. */
export type AppErrorCode =
  | "network"
  | "timeout"
  | "unknown"
  | "unauthorized"
  | "forbidden"
  | "notFound"
  | "invalidResponse"
  | "rateLimited"
  | "csrf"
  | "upload.failed"
  | "upload.tooLarge"
  | "upload.unsupportedType"
  | "upload.interrupted";

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly status: number | undefined;

  constructor(code: AppErrorCode, options?: { status?: number; cause?: unknown }) {
    super(code, options?.cause === undefined ? undefined : { cause: options.cause });
    this.name = new.target.name;
    this.code = code;
    this.status = options?.status;
  }
}

export class NetworkError extends AppError {
  constructor(cause?: unknown) {
    super("network", { cause });
  }
}
export class TimeoutError extends AppError {
  constructor(cause?: unknown) {
    super("timeout", { cause });
  }
}
export class InvalidResponseError extends AppError {
  constructor(cause?: unknown) {
    super("invalidResponse", { cause });
  }
}
export class UnauthorizedError extends AppError {
  constructor() {
    super("unauthorized", { status: 401 });
  }
}
export class ForbiddenError extends AppError {
  constructor() {
    super("forbidden", { status: 403 });
  }
}
export class NotFoundAppError extends AppError {
  constructor() {
    super("notFound", { status: 404 });
  }
}
export class UploadError extends AppError {
  constructor(code: Extract<AppErrorCode, `upload.${string}`> = "upload.failed", cause?: unknown) {
    super(code, { cause });
  }
}
