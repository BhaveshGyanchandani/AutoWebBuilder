/**
 * PAGINATION — shared by every template (static, crawlable listing pages) and by the browser runtime
 * (client-side grids), so "page 3 of 12" means exactly the same thing everywhere.
 *
 * `paginate` and `pageNumbers` are stringified into the client runtime: keep them self-contained.
 */

export interface Page<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  hasPrev: boolean;
  hasNext: boolean;
}

/** Clamps untrusted page / pageSize input and slices. Never throws; page 0, NaN and 99999 all behave. */
export function paginate<T>(items: T[], page: number, pageSize: number, maxPageSize = 100): Page<T> {
  const size = Math.min(Math.max(1, Math.floor(Number(pageSize)) || 1), maxPageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, Math.floor(Number(page)) || 1), totalPages);
  return {
    items: items.slice((current - 1) * size, current * size),
    page: current,
    pageSize: size,
    total: items.length,
    totalPages,
    hasPrev: current > 1,
    hasNext: current < totalPages,
  };
}

/** [1, '…', 4, 5, 6, '…', 20]: compact page list for pagination controls. */
export function pageNumbers(current: number, totalPages: number, radius = 1): Array<number | '…'> {
  const out: Array<number | '…'> = [];
  let prev = 0;
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || (p >= current - radius && p <= current + radius)) {
      if (p - prev > 1) out.push('…');
      out.push(p);
      prev = p;
    }
  }
  return out;
}

/** Number of static pages needed for `total` items. */
export const pageCount = (total: number, pageSize: number) => Math.max(1, Math.ceil(total / Math.max(1, pageSize)));

// ---- cursor pagination (for APIs / very large lists where offsets get slow) ----

export function encodeCursor(value: Record<string, string | number>): string {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

export function decodeCursor(cursor: string | undefined): Record<string, string | number> | null {
  if (!cursor || cursor.length > 512) return null;
  try {
    const v: unknown = JSON.parse(Buffer.from(cursor, 'base64url').toString('utf8'));
    return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, string | number>) : null;
  } catch {
    return null;
  }
}
