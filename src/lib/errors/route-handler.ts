import "server-only";

import { errorContext, logger } from "@/lib/logger/server-logger";

type Handler = (request: Request) => Promise<Response>;

/** Catches everything, logs it and returns a compact JSON error with the right status. */
export function withRouteHandler(name: string, handler: Handler): Handler {
  return async (request) => {
    try {
      return await handler(request);
    } catch (error) {
      logger.error("route.failed", { route: name, method: request.method, ...errorContext(error) });
      return Response.json({ error: "internal" }, { status: 500 });
    }
  };
}
