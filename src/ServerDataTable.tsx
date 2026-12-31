"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button } from "./Button";
import { Card } from "./Card";
import { AddButton, ColumnPicker, DataTable, tableLabels, type DataTableColumn, type DataTableLabels } from "./DataTable";
import { ArrowDownIcon, ArrowUpIcon, SearchIcon, SortIcon } from "./icons";
import { Input } from "./Input";
import { useLocale } from "./locale";
import { MultiCombobox, type MultiComboboxOption } from "./MultiCombobox";
import { Pagination } from "./Pagination";

/** The skeleton stays at least this long so changing pages does not flicker. */
const MIN_SKELETON_MS = 200;

/** Without `options` the choices come from the server. `initial`: picked when the table opens. */
export type ServerDataTableFilter = { id: string; label: string; options?: MultiComboboxOption[]; initial?: string[] };

/** What `url` must answer. `options` lists the choices of filters that have none of their own. */
export type ServerDataTableResult<T> = { rows: T[]; total: number; page: number; options: Record<string, string[]> };

export type ServerDataTableProps<T> = {
  /** An address, or a function that loads the rows itself. Called with `page`, `pageSize`, `search`, `sort`, `order`, `lang` and one `filter.<id>` (comma separated) per active filter. */
  url: string | ((params: URLSearchParams, signal: AbortSignal) => Promise<ServerDataTableResult<T>>);
  /** Extra query parameters. */
  params?: Record<string, string>;
  title: string;
  description?: string;
  /** A column with `value` can be sorted; the server must know its `id`. */
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  filters?: ServerDataTableFilter[];
  /** Extra buttons on the right of the toolbar. */
  toolbarActions?: ReactNode;
  /** Shows an add button at the end of the toolbar; `labels.add` is its name. */
  onAdd?: () => void;
  pageSizes?: number[];
  /** Raise it to load again after the data changed. */
  reloadKey?: number;
  onRows?: (rows: T[]) => void;
  labels?: Partial<DataTableLabels>;
};

const TEXT = {
  en: { unsorted: "not sorted", ascending: "ascending", descending: "descending", failed: "Data could not be loaded.", retry: "Try again" },
  id: { unsorted: "belum diurutkan", ascending: "urut naik", descending: "urut turun", failed: "Data gagal dimuat.", retry: "Coba lagi" },
};

/** DataTable whose rows come from the server page by page; search, filters and sorting are done by the server. */
export function ServerDataTable<T>({ url, params: extra, title, description, columns, getRowId, filters = [], toolbarActions, onAdd, pageSizes = [5, 10, 25, 50], reloadKey = 0, onRows, labels: custom }: ServerDataTableProps<T>) {
  const locale = useLocale();
  const text = TEXT[locale];
  const labels = { ...tableLabels[locale], ...custom };
  const [typed, setTyped] = useState("");
  const [query, setQuery] = useState({ page: 1, pageSize: pageSizes[0] ?? 10, search: "", sort: "", order: "asc" });
  const [picked, setPicked] = useState<Record<string, string[]>>(() => Object.fromEntries(filters.map((filter) => [filter.id, filter.initial ?? []])));
  const [hidden, setHidden] = useState<string[]>([]);
  const [retry, setRetry] = useState(0);
  const [loaded, setLoaded] = useState<{ key: string; data: ServerDataTableResult<T> | null } | null>(null);
  const [last, setLast] = useState<ServerDataTableResult<T> | null>(null);
  const notify = useRef(onRows);
  const load = useRef(url);
  useEffect(() => {
    notify.current = onRows;
    load.current = url;
  });

  const params = new URLSearchParams({ ...query, page: String(query.page), pageSize: String(query.pageSize), lang: locale, ...extra });
  for (const [id, values] of Object.entries(picked)) if (values.length > 0) params.set(`filter.${id}`, values.join(","));
  const address = `${typeof url === "string" ? url : ""}?${params}`;
  const key = `${address}#${reloadKey}.${retry}`;
  const loading = loaded?.key !== key;
  const failed = !loading && loaded.data === null;

  useEffect(() => {
    const abort = new AbortController();
    const wait = new Promise((resolve) => setTimeout(resolve, MIN_SKELETON_MS));
    const own = load.current;
    const request = (typeof own === "function"
      ? Promise.resolve().then(() => own(new URLSearchParams(address.slice(1)), abort.signal))
      : fetch(address, { signal: abort.signal }).then((response) => (response.ok ? (response.json() as Promise<ServerDataTableResult<T>>) : null))
    ).catch(() => null);
    void Promise.all([request, wait]).then(([data]) => {
      if (abort.signal.aborted) return;
      setLoaded({ key, data });
      if (!data) return;
      setLast(data);
      notify.current?.(data.rows);
    });
    return () => abort.abort();
  }, [address, key]);

  useEffect(() => {
    const timer = setTimeout(() => setQuery((now) => (now.search === typed.trim() ? now : { ...now, search: typed.trim(), page: 1 })), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  const total = last?.total ?? 0;
  const page = loading ? query.page : (last?.page ?? 1);
  const go = (next: number) => setQuery({ ...query, page: next });
  const nextSort = (id: string) => (query.sort !== id ? { sort: id, order: "asc" } : query.order === "asc" ? { sort: id, order: "desc" } : { sort: "", order: "asc" });

  const shown: DataTableColumn<T>[] = columns
    .filter((column) => !hidden.includes(column.id))
    .map((column) => ({
      id: column.id,
      hideable: false,
      clamp: column.clamp,
      className: column.className,
      cell: column.cell ?? ((row) => column.value?.(row)),
      header: column.value ? (
        <button type="button" onClick={() => setQuery({ ...query, ...nextSort(column.id), page: 1 })} className="relative -mx-2 inline-flex min-h-9 items-center gap-1 rounded-md px-2 uppercase hover:bg-black/5 hover:text-fg dark:hover:bg-white/5">
          {column.header}
          {query.sort !== column.id ? <SortIcon className="text-sm opacity-60" /> : query.order === "asc" ? <ArrowUpIcon className="text-sm" /> : <ArrowDownIcon className="text-sm" />}
          <span className="sr-only">{query.sort !== column.id ? text.unsorted : query.order === "asc" ? text.ascending : text.descending}</span>
        </button>
      ) : column.header,
    }));

  return (
    <Card className="overflow-hidden p-0" aria-busy={loading}>
      <div className="border-b border-black/8 px-4 py-4 dark:border-line">
        <h2 className="text-base font-semibold text-fg">{title}</h2>
        {description ? <p className="text-sm text-fg-muted">{description}</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2 border-b border-black/8 px-4 py-3 dark:border-line">
        <div className="relative w-full sm:w-72">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-faint" />
          <Input type="search" value={typed} maxLength={100} onChange={(event) => setTyped(event.target.value)} placeholder={labels.search} aria-label={`${labels.search} ${title}`} className="pl-9" />
        </div>
        {filters.map((filter) => (
          <MultiCombobox
            key={filter.id}
            label={filter.label}
            options={filter.options ?? (last?.options[filter.id] ?? []).map((value) => ({ value, label: value }))}
            picked={picked[filter.id] ?? []}
            onChange={(values) => {
              setPicked({ ...picked, [filter.id]: values });
              go(1);
            }}
          />
        ))}
        <div className="ml-auto flex items-center gap-2">
          <ColumnPicker columns={columns} hidden={hidden} onChange={setHidden} label={labels.columns} />
          {toolbarActions}
          {onAdd ? <AddButton label={labels.add} onClick={onAdd} /> : null}
        </div>
      </div>
      {failed ? (
        <div role="alert" className="flex flex-col items-center gap-3 px-4 py-10 text-sm">
          {text.failed}
          <Button variant="outline" onClick={() => setRetry(retry + 1)} className="h-11">{text.retry}</Button>
        </div>
      ) : (
        <DataTable compact loading={loading} columns={shown} rows={loading ? [] : (last?.rows ?? [])} getRowId={getRowId} labels={labels} className="rounded-none border-0 shadow-none" />
      )}
      <Pagination page={page} pageSize={query.pageSize} pageSizes={pageSizes} total={total} onPage={go} onPageSize={(pageSize) => setQuery({ ...query, pageSize, page: 1 })} labels={labels} />
    </Card>
  );
}
