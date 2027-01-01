import "server-only";

import { unstable_rethrow } from "next/navigation"; // one place to touch if Next renames it
import { getTranslations } from "next-intl/server";
import type { z } from "zod";

import { errorContext, logger } from "@/lib/logger/server-logger";
import { fieldErrorsFromZod } from "@/lib/i18n/translate-issue";

import { mapError } from "./map-error";
import { failResult, okResult, type ActionResult } from "./result";

type Options<S extends z.ZodType, O> = {
  /** Stable name used in logs, e.g. "auth.requestOtp". */
  name: string;
  schema: S;
  handler: (input: z.output<S>) => Promise<O>;
};

/**
 * Wraps every Server Action: validate -> run -> map errors. Never throws to the client
 * except framework control flow (redirect, notFound), which is re-thrown untouched.
 * Callers authorize inside `handler` (requireSession arrives in branch 2).
 */
export function safeAction<S extends z.ZodType, O>({ name, schema, handler }: Options<S, O>) {
  return async (input: unknown): Promise<ActionResult<O>> => {
    const [tErrors, tValidation] = await Promise.all([
      getTranslations("errors"),
      getTranslations("validation"),
    ]);
    const parsed = schema.safeParse(input);
    if (!parsed.success) {
      return failResult({
        code: "validation",
        message: tValidation("required"),
        source: "app",
        fieldErrors: fieldErrorsFromZod(parsed.error, (key, values) => tValidation(key, values)),
      });
    }
    try {
      return okResult(await handler(parsed.data));
    } catch (error) {
      unstable_rethrow(error);
      logger.error("action.failed", { action: name, ...errorContext(error) });
      return failResult(mapError(error, (key) => tErrors(key)));
    }
  };
}
