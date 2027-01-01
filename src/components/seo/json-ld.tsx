import { serializeJsonLd } from "@/lib/seo/json-ld";

/** One of the two places dangerouslySetInnerHTML is allowed; the payload is escaped. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
