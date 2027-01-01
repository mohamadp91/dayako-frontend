// Pure helpers (no server-only import): also used by next.config.ts.

export type SecurityHeader = { key: string; value: string };

type CspInput = { cdnOrigin: string; uploadOrigin: string; dev: boolean };

export function buildCsp({ cdnOrigin, uploadOrigin, dev }: CspInput): string {
  const directives = [
    "default-src 'self'",
    // Next.js inlines small bootstrap scripts; a nonce policy is a hardening decision (docs/decisions.md D-007).
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: ${cdnOrigin}`,
    `media-src 'self' ${cdnOrigin}`,
    "font-src 'self'",
    `connect-src 'self' ${uploadOrigin}${dev ? " ws:" : ""}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];
  return directives.join("; ");
}

export function buildSecurityHeaders(input: CspInput): SecurityHeader[] {
  return [
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
    { key: "X-Frame-Options", value: "DENY" },
    // Report-only on public pages first (contract section 20; open question 4).
    { key: "Content-Security-Policy-Report-Only", value: buildCsp(input) },
  ];
}
