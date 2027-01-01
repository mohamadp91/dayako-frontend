import type { ZodError } from "zod";

/** `t` resolves a key (with optional ICU values) inside the `validation` namespace. */
export type ValidationTranslator = (
  key: string,
  values?: Record<string, string | number>,
) => string;

/** Schemas carry message keys such as "maxLength|max=200"; this resolves them through JSON. */
export function translateIssue(message: string, t: ValidationTranslator): string {
  const [key = "required", ...rest] = message.split("|");
  const values: Record<string, string | number> = {};
  for (const pair of rest.join("|").split(",")) {
    const [name, raw] = pair.split("=");
    if (name && raw !== undefined) values[name] = Number.isNaN(Number(raw)) ? raw : Number(raw);
  }
  return t(key, values);
}

export function fieldErrorsFromZod(
  error: ZodError,
  t: ValidationTranslator,
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const issue of error.issues) {
    const field = issue.path.join(".") || "_form";
    (out[field] ??= []).push(translateIssue(issue.message, t));
  }
  return out;
}
