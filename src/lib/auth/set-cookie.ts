// Pure (no server-only): also used by src/proxy.ts.

export type ParsedCookie = { name: string; value: string; maxAge: number | undefined };

/** Reads name, value and lifetime from a backend Set-Cookie header. */
export function parseSetCookie(header: string): ParsedCookie | undefined {
  const [pair, ...attrs] = header.split(";").map((part) => part.trim());
  if (!pair) return undefined;
  const eq = pair.indexOf("=");
  if (eq < 1) return undefined;
  let maxAge: number | undefined;
  for (const attr of attrs) {
    const [key, raw] = attr.split("=");
    if (key?.toLowerCase() === "max-age" && raw !== undefined && !Number.isNaN(Number(raw))) {
      maxAge = Number(raw);
    }
  }
  return { name: pair.slice(0, eq), value: decodeURIComponent(pair.slice(eq + 1)), maxAge };
}
