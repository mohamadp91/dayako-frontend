import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

import { getEnv } from "@/config/env";
import { revalidateTags } from "@/lib/api/revalidate";
import { withRouteHandler } from "@/lib/errors/route-handler";
import { logger } from "@/lib/logger/server-logger";

const WINDOW_MS = 5 * 60_000;
const bodySchema = z.object({
  tags: z.array(z.string().min(1).max(100)).min(1).max(50),
  timestamp: z.number().int(),
});

/** Signed webhook: header `x-signature: sha256=<hex>` over `${timestamp}.${rawBody}` (HMAC with REVALIDATE_SECRET). */
export const POST = withRouteHandler("revalidate", async (request) => {
  const raw = await request.text();
  const header = request.headers.get("x-signature") ?? "";
  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(raw);
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const body = bodySchema.safeParse(parsedBody);
  if (!body.success) return Response.json({ error: "bad_request" }, { status: 400 });

  const expected = createHmac("sha256", getEnv().REVALIDATE_SECRET)
    .update(`${body.data.timestamp}.${raw}`)
    .digest("hex");
  const given = header.replace(/^sha256=/, "");
  const valid =
    given.length === expected.length && timingSafeEqual(Buffer.from(given), Buffer.from(expected));
  const fresh = Math.abs(Date.now() - body.data.timestamp) <= WINDOW_MS;
  if (!valid || !fresh) {
    logger.warn("revalidate.rejected", { fresh });
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  revalidateTags(body.data.tags);
  return Response.json({ revalidated: body.data.tags });
});
