"use client";

import { useMemo, useState } from "react";

/**
 * Real client-side pagination over an already-filtered array. Reused across every
 * list page so "Prev/Next" stop being permanently-disabled placeholders. Resets
 * to a valid page automatically if the source array shrinks (e.g. after a filter
 * or a delete) below the current page's range.
 */
export function usePagination<T>(items: T[], pageSize = 10) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const clampedPage = Math.min(page, pageCount);

  const paged = useMemo(
    () => items.slice((clampedPage - 1) * pageSize, clampedPage * pageSize),
    [items, clampedPage, pageSize],
  );

  const rangeLabel =
    items.length === 0
      ? `0-0 ( Total: 0 )`
      : `${(clampedPage - 1) * pageSize + 1}-${Math.min(clampedPage * pageSize, items.length)} ( Total: ${items.length} )`;

  return {
    page: clampedPage,
    pageCount,
    paged,
    canPrev: clampedPage > 1,
    canNext: clampedPage < pageCount,
    prev: () => setPage((p) => Math.max(1, p - 1)),
    next: () => setPage((p) => Math.min(pageCount, p + 1)),
    rangeLabel,
  };
}
