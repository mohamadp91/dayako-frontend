export type RawSearchParams = Record<string, string | string[] | undefined>;

/** First value of a query parameter (Next gives string | string[] | undefined). */
export function first(params: RawSearchParams, key: string): string | undefined {
  const value = params[key];
  return Array.isArray(value) ? value[0] : value;
}

/** Builds "?a=1&b=2" from defined values; empty values are dropped. */
export function toQueryString(
  values: Record<string, string | number | boolean | undefined | null>,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (value === undefined || value === null || value === "" || value === false) continue;
    query.set(key, value === true ? "1" : String(value));
  }
  const text = query.toString();
  return text ? `?${text}` : "";
}
