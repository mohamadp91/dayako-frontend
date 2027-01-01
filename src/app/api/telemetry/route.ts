import { z } from "zod";

import { withRouteHandler } from "@/lib/errors/route-handler";
import { logger } from "@/lib/logger/server-logger";
import { clientIp, createRateLimiter } from "@/lib/security/rate-limit";

const MAX_BYTES = 8 * 1024;
const limited = createRateLimiter(60_000, 20);

const reportSchema = z.object({
  message: z.string().max(300),
  stack: z.string().max(600),
  route: z.string().max(200),
  digest: z.string().max(64).optional(),
  ua: z.string().max(20),
});

export const POST = withRouteHandler("telemetry", async (request) => {
  if (limited(clientIp(request))) return new Response(null, { status: 429 });
  const text = await request.text();
  if (text.length > MAX_BYTES) return new Response(null, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const parsed = reportSchema.safeParse(json);
  if (!parsed.success) return new Response(null, { status: 400 });
  logger.warn("client.error", parsed.data); // never echoes input back
  return new Response(null, { status: 204 });
});
