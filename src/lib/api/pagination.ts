// Cursor pagination everywhere (owner decision). The Dayako API uses cursors for public lists:
// data = { items, nextCursor } and a `cursor` query. Endpoints that are page-based on the backend
// (reviews, admin lists) are wrapped with the adapter below so pages and URLs only ever see cursors.

export type CursorPage<T> = { items: T[]; nextCursor: string | null };

const PAGE_CURSOR = /^p(\d{1,5})$/;

/** Cursor for a page-based endpoint: "p2" means page 2. No cursor means page 1. */
export function cursorToPage(cursor: string | undefined): number {
  const match = cursor ? PAGE_CURSOR.exec(cursor) : null;
  return match?.[1] ? Math.max(1, Number(match[1])) : 1;
}

export function pageToCursor(page: number, pageSize: number, total: number): string | null {
  return page * pageSize < total ? `p${page + 1}` : null;
}
