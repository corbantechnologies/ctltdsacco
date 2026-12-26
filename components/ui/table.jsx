"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import TablePager, { usePageSize } from "@/components/general/TablePager"

// One table look across the portal (same as the upload preview): a rounded
// frame, a light header row, lines between every column, compact rows.
function Table({ className, ...props }) {
  return (
    <div data-slot="table-container" className="relative w-full overflow-x-auto rounded-md border border-stone-200 bg-white">
      <table
        data-slot="table"
        className={cn(
          "w-full caption-bottom text-left text-[13px] [&_td:not(:last-child)]:border-r [&_td]:border-stone-100 [&_th:not(:last-child)]:border-r [&_th]:border-stone-200",
          className
        )}
        {...props} />
    </div>
  );
}

function TableHeader({ className, ...props }) {
  return <thead data-slot="table-header" className={cn("bg-stone-50 [&_tr]:hover:bg-transparent", className)} {...props} />;
}

// Tables with more than 10 rows page themselves; rows per page is the
// reader's choice (see TablePager). Pass paginate={false} to show every row.
const PAGE_FROM = 10;

function TableBody({ className, children, paginate = true, ...props }) {
  const rows = React.Children.toArray(children).filter(React.isValidElement);
  const [pageSize, setPageSize] = usePageSize(25);
  const [page, setPage] = React.useState(1);
  const total = rows.length;
  React.useEffect(() => setPage(1), [total, pageSize]);
  const cls = cn("[&_tr]:border-t [&_tr]:border-stone-100", className);
  if (!paginate || total <= PAGE_FROM) {
    return <tbody data-slot="table-body" className={cls} {...props}>{children}</tbody>;
  }
  const pages = pageSize ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  const current = Math.min(page, pages);
  const visible = pageSize ? rows.slice((current - 1) * pageSize, current * pageSize) : rows;
  return (
    <>
      <tbody data-slot="table-body" className={cls} {...props}>{visible}</tbody>
      <tfoot data-slot="table-pager">
        <tr className="border-t border-stone-200 hover:bg-transparent">
          <td colSpan={1000} className="bg-white px-3 py-1.5">
            <TablePager total={total} page={current} pageSize={pageSize} onPage={setPage} onPageSize={setPageSize} />
          </td>
        </tr>
      </tfoot>
    </>
  );
}

function TableFooter({ className, ...props }) {
  return <tfoot data-slot="table-footer" className={cn("border-t border-stone-200 bg-stone-50 font-medium", className)} {...props} />;
}

function TableRow({ className, ...props }) {
  return (
    <tr
      data-slot="table-row"
      className={cn("transition-colors hover:bg-stone-50/70 data-[state=selected]:bg-stone-100", className)}
      {...props} />
  );
}

function TableHead({ className, ...props }) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "whitespace-nowrap px-3 py-1.5 text-left align-middle text-xs font-medium normal-case tracking-normal text-stone-500 [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props} />
  );
}

function TableCell({ className, ...props }) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "whitespace-nowrap px-3 py-1.5 align-middle text-stone-800 [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props} />
  );
}

function TableCaption({ className, ...props }) {
  return <caption data-slot="table-caption" className={cn("mt-4 text-sm text-stone-500", className)} {...props} />;
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
