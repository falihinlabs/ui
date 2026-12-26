"use client";

import { Button } from "./Button";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { pageRange } from "./pageRange";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";

export type PaginationProps = {
  page: number;
  pageSize: number;
  pageSizes: number[];
  total: number;
  onPage: (page: number) => void;
  onPageSize: (size: number) => void;
  labels: { rows: string; previous: string; next: string; none: string; count: (from: number, to: number, total: number) => string };
};

/** Table footer: row count, rows per page and numbered pages. */
export function Pagination({ page, pageSize, pageSizes, total, onPage, onPageSize, labels }: PaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-black/8 px-4 py-3 dark:border-line">
      <p className="text-sm text-fg-muted" role="status">{total === 0 ? labels.none : labels.count((page - 1) * pageSize + 1, Math.min(page * pageSize, total), total)}</p>
      <div className="flex flex-wrap items-center gap-3">
        <Select value={String(pageSize)} onValueChange={(value) => onPageSize(Number(value))}>
          <SelectTrigger className="h-9 w-auto gap-2" aria-label={labels.rows}>
            <span className="text-fg-muted">{labels.rows}</span>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>{pageSizes.map((size) => <SelectItem key={size} value={String(size)}>{size}</SelectItem>)}</SelectContent>
        </Select>
        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" aria-label={labels.previous} disabled={page <= 1} onClick={() => onPage(page - 1)}><ChevronLeftIcon className="text-lg" /></Button>
          {pageRange(page, pageCount).map((item, index) =>
            item === null ? <span key={`gap-${index}`} className="px-1 text-sm text-fg-muted">…</span> : (
              <Button key={item} variant={item === page ? "solid" : "outline"} size="icon" aria-current={item === page ? "page" : undefined} onClick={() => onPage(item)}>{item}</Button>
            ),
          )}
          <Button variant="outline" size="icon" aria-label={labels.next} disabled={page >= pageCount} onClick={() => onPage(page + 1)}><ChevronRightIcon className="text-lg" /></Button>
        </div>
      </div>
    </div>
  );
}
