import "server-only";

import { errorContext, logger } from "@/lib/logger/server-logger";

/** For secondary page sections: log the failure and fall back, so one slow list never breaks a page. */
export async function safely<T>(event: string, promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await promise;
  } catch (error) {
    logger.warn(event, errorContext(error));
    return fallback;
  }
}
