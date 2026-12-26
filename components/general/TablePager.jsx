"use client";

// Pager shown under any table with more than a few rows: rows per page
// (10, 25, 50, 100 or All, remembered on this device), first/previous/next/last
// and "1–25 of 340".
import * as React from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";

export const PAGE_SIZES = [10, 25, 50, 100, 0]; // 0 = All
const KEY = "table-page-size";
const EVENT = "table-page-size-change";

function readSize(fallback) {
  if (typeof window === "undefined") return fallback;
  const n = Number(window.localStorage.getItem(KEY));
  return PAGE_SIZES.includes(n) && window.localStorage.getItem(KEY) !== null ? n : fallback;
}

/** Rows per page, shared by every table and kept between visits. */
export function usePageSize(fallback = 25) {
  const [size, setSize] = React.useState(fallback);
  React.useEffect(() => {
    setSize(readSize(fallback));
    const sync = () => setSize(readSize(fallback));
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, [fallback]);
  const update = React.useCallback((n) => {
    window.localStorage.setItem(KEY, String(n));
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [size, update];
}

const btn =
  "inline-flex h-7 w-7 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-600 hover:bg-stone-50 disabled:pointer-events-none disabled:opacity-40";

/** For lists the server pages: no "All", and All saved elsewhere becomes 100. */
export const SERVER_PAGE_SIZES = [10, 25, 50, 100];

export default function TablePager({ total, page, pageSize, onPage, onPageSize, label = "rows", sizes = PAGE_SIZES }) {
  const pages = pageSize ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  const from = total === 0 ? 0 : pageSize ? (page - 1) * pageSize + 1 : 1;
  const to = pageSize ? Math.min(page * pageSize, total) : total;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
      <div className="flex items-center gap-2">
        <span>Rows per page</span>
        <select
          aria-label="Rows per page"
          value={pageSize}
          onChange={(e) => onPageSize(Number(e.target.value))}
          className="h-7 rounded-md border border-stone-200 bg-white px-1.5 text-xs text-stone-700 focus:outline-none focus:ring-2 focus:ring-[color-mix(in_srgb,var(--primary)_18%,transparent)]"
        >
          {sizes.map((n) => (
            <option key={n} value={n}>{n || "All"}</option>
          ))}
        </select>
        <span className="ml-2">
          {from.toLocaleString()}–{to.toLocaleString()} of {total.toLocaleString()} {label}
        </span>
      </div>
      {pages > 1 && (
        <div className="flex items-center gap-1">
          <button type="button" className={btn} onClick={() => onPage(1)} disabled={page <= 1} aria-label="First page"><ChevronsLeft className="h-3.5 w-3.5" /></button>
          <button type="button" className={btn} onClick={() => onPage(page - 1)} disabled={page <= 1} aria-label="Previous page"><ChevronLeft className="h-3.5 w-3.5" /></button>
          <span className="px-2 text-stone-700">Page {page} of {pages}</span>
          <button type="button" className={btn} onClick={() => onPage(page + 1)} disabled={page >= pages} aria-label="Next page"><ChevronRight className="h-3.5 w-3.5" /></button>
          <button type="button" className={btn} onClick={() => onPage(pages)} disabled={page >= pages} aria-label="Last page"><ChevronsRight className="h-3.5 w-3.5" /></button>
        </div>
      )}
    </div>
  );
}
