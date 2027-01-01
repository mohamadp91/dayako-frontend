export type ActionError = {
  code: string;
  message: string;
  source: "api" | "app";
  /** Only produced by our own Zod validation; the backend returns one joined message. */
  fieldErrors?: Record<string, string[]>;
};

export type ActionResult<T> = { ok: true; data: T } | { ok: false; error: ActionError };

export const okResult = <T>(data: T): ActionResult<T> => ({ ok: true, data });
export const failResult = (error: ActionError): ActionResult<never> => ({ ok: false, error });
