import { z } from "zod";

/** Success shape of every Dayako API response (src/common/api/api-response.interceptor.ts). */
export const successEnvelope = <T extends z.ZodType>(data: T) =>
  z.object({
    message: z.string(),
    code: z.string(),
    timestamp: z.string(),
    path: z.string(),
    data,
    meta: z.record(z.string(), z.unknown()).optional(),
  });

/** Error shape (src/common/errors/global-exception.filter.ts). No per-field details exist. */
export const errorEnvelope = z.object({
  message: z.string(),
  code: z.string(),
  timestamp: z.string().optional(),
  path: z.string().optional(),
});

/** Public lists are cursor-based; the cursor sits inside `data`. */
export const cursorPage = <T extends z.ZodType>(item: T) =>
  z.object({ items: z.array(item), nextCursor: z.string().nullable() });

/** Admin lists are page-based. */
export const pagedList = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    total: z.number().int().nonnegative(),
    page: z.number().int().positive(),
    pageSize: z.number().int().positive(),
  });
