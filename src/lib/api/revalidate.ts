import "server-only";

import { revalidateTag } from "next/cache"; // one place to touch if the caching API changes

/** "max" serves stale content while the fresh copy is built in the background. */
export function revalidateTags(tags: readonly string[]): void {
  for (const tag of tags) revalidateTag(tag, "max");
}
