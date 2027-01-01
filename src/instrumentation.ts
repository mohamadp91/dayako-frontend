import type { Instrumentation } from "next";

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { getEnv } = await import("./config/env");
    getEnv(); // fail at startup with a clear message when the environment is wrong
  }
}

// Every unhandled server error is logged once with route, method, digest and request id.
export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { errorContext, logger } = await import("./lib/logger/server-logger");
  const requestId = request.headers["x-request-id"];
  const digest = (error as { digest?: string }).digest;
  logger.error("request.error", {
    route: context.routePath,
    method: request.method,
    requestId: Array.isArray(requestId) ? requestId[0] : requestId,
    ...(digest ? { digest } : {}),
    ...errorContext(error),
  });
};
