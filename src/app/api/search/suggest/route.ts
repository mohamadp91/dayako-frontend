import { z } from "zod";

import { suggestSearch } from "@/lib/api/endpoints/search";
import { withRouteHandler } from "@/lib/errors/route-handler";
import { clientIp, createRateLimiter } from "@/lib/security/rate-limit";

// The one same-origin read the browser makes (docs/decisions.md D-013): the backend URL stays server-only.
const limited = createRateLimiter(60_000, 90);
const querySchema = z.string().trim().min(2).max(60);
const EMPTY = { products: [], categories: [], brands: [] };

export const GET = withRouteHandler("search.suggest", async (request) => {
  if (limited(clientIp(request))) return new Response(null, { status: 429 });
  const parsed = querySchema.safeParse(new URL(request.url).searchParams.get("q") ?? "");
  if (!parsed.success) return Response.json(EMPTY);
  const data = await suggestSearch(parsed.data);
  return Response.json(data, { headers: { "cache-control": "public, max-age=60" } });
});
