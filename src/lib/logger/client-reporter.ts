import "client-only";

type Report = {
  message: string;
  stack: string;
  route: string;
  digest?: string;
  ua: string;
};

const sent = new Set<string>();
let lastSent = 0;
const MIN_INTERVAL_MS = 2000;

function hash(text: string): string {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return String(h);
}

function uaFamily(): string {
  const ua = navigator.userAgent;
  for (const name of ["Firefox", "Edg", "Chrome", "Safari"]) if (ua.includes(name)) return name;
  return "other";
}

/** Sends a small, sanitized, deduplicated and throttled report. No personal data is included. */
export function reportClientError(error: unknown, digest?: string): void {
  const err = error instanceof Error ? error : new Error(String(error));
  const report: Report = {
    message: err.message.slice(0, 300),
    stack: (err.stack ?? "").split("\n").slice(0, 4).join("\n").slice(0, 600),
    route: window.location.pathname,
    ...(digest ? { digest } : {}),
    ua: uaFamily(),
  };
  const key = hash(`${report.message}${report.stack}${report.route}`);
  const now = Date.now();
  if (sent.has(key) || now - lastSent < MIN_INTERVAL_MS) return;
  sent.add(key);
  lastSent = now;
  navigator.sendBeacon(
    "/api/telemetry",
    new Blob([JSON.stringify(report)], { type: "application/json" }),
  );
}
