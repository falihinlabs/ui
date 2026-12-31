"use client";

import { useMemo, useState, type ReactNode } from "react";
import { AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogRoot, AlertDialogTitle, AlertDialogTrigger } from "./AlertDialogBase";
import { Button } from "./Button";
import { Card } from "./Card";
import { csvCell } from "./csvCell";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./DropdownMenu";
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, CloseIcon, ColumnsIcon, DownloadIcon, EditIcon, ExternalIcon, EyeOffIcon, PlusIcon, SearchIcon, SortIcon, TrashIcon } from "./icons";
import { Input } from "./Input";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";
import { MultiCombobox, type MultiComboboxOption } from "./MultiCombobox";
import { Pagination } from "./Pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";
import { Skeleton } from "./Skeleton";
import { matchesQuery } from "./sort";
import { Tooltip, TooltipProvider } from "./Tooltip";

export type DataTableColumn<T> = {
  /** Unique id; also the sort key. */
  id: string;
  header: ReactNode;
  /** Plain value used for sorting, search and CSV export. Without it the column is not sortable, searchable or exported. */
  value?: (row: T) => string | number;
  /** Rendered cell. Defaults to `value(row)`. */
  cell?: (row: T) => ReactNode;
  className?: string;
  /** Set false to keep the column out of the show/hide list. */
  hideable?: boolean;
  /** Long text: limited to the "Text" lines setting (1, 2, 3 or all lines). */
  clamp?: boolean;
};

/** A multi-select filter in the toolbar. A row passes when `value(row)` is one of the ticked options (or nothing is ticked). */
export type DataTableFilter<T> = {
  id: string;
  label: string;
  /** Each option is a chip (`tone` as in Badge) in the list and, when ticked, on the button; 3 or more ticked collapse into one chip with the count. */
  options: MultiComboboxOption[];
  value: (row: T) => string;
};

export type DataTableLabels = {
  search: string;
  columns: string;
  export: string;
  rows: string;
  text: string;
  textLines: (n: number | "all") => string;
  empty: string;
  none: string;
  count: (from: number, to: number, total: number) => string;
  sortAsc: string;
  sortDesc: string;
  clearSort: string;
  hideColumn: string;
  showRows: string;
  hideRows: string;
  previous: string;
  next: string;
  add: string;
};

const ENGLISH: DataTableLabels = {
  search: "Search...",
  columns: "Columns",
  export: "CSV",
  rows: "Rows",
  text: "Text",
  textLines: (n) => (n === "all" ? "All" : n === 1 ? "1 line" : `${n} lines`),
  empty: "No data.",
  none: "No data",
  count: (from, to, total) => `Showing ${from}-${to} of ${total}`,
  sortAsc: "Ascending",
  sortDesc: "Descending",
  clearSort: "Clear sort",
  hideColumn: "Hide column",
  showRows: "Show rows",
  hideRows: "Hide rows",
  previous: "Previous page",
  next: "Next page",
  add: "Add",
};

const INDONESIAN: DataTableLabels = {
  search: "Cari...",
  columns: "Kolom",
  export: "CSV",
  rows: "Baris",
  text: "Teks",
  textLines: (n) => (n === "all" ? "Semua" : `${n} baris`),
  empty: "Belum ada data.",
  none: "Belum ada data",
  count: (from, to, total) => `${from}-${to} dari ${total}`,
  sortAsc: "Urut naik",
  sortDesc: "Urut turun",
  clearSort: "Hapus urutan",
  hideColumn: "Sembunyikan kolom",
  showRows: "Tampilkan baris",
  hideRows: "Sembunyikan baris",
  previous: "Halaman sebelumnya",
  next: "Halaman berikutnya",
  add: "Tambah",
};

export const tableLabels = { en: ENGLISH, id: INDONESIAN };

export type DataTableProps<T> = {
  columns: DataTableColumn<T>[];
  rows: T[];
  getRowId: (row: T) => string;
  title?: string;
  description?: string;
  filters?: DataTableFilter<T>[];
  /** Extra buttons on the right of the toolbar. */
  toolbarActions?: ReactNode;
  /** Shows an add button at the end of the toolbar; `labels.add` is its name. */
  onAdd?: () => void;
  /** Shows the CSV button; the file is `<exportFileName>.csv`. */
  exportFileName?: string;
  /** Rows per page choices. First one is the default. */
  pageSizes?: number[];
  /** Show skeleton rows instead of data. */
  loading?: boolean;
  /** No toolbar and no footer; all rows are shown. */
  compact?: boolean;
  /** Adds a header button that folds the rows away. */
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  rowClassName?: (row: T) => string | undefined;
  /** Replace any of the built-in texts (for example to translate them). */
  labels?: Partial<DataTableLabels>;
  className?: string;
};

type Order = "asc" | "desc";
type Lines = "1" | "2" | "3" | "all";

const LINES_CLASS: Record<Lines, string> = { "1": "line-clamp-1", "2": "line-clamp-2", "3": "line-clamp-3", all: "" };

/** Client-side table: search, filters, sort menu per column, show/hide columns, CSV export, text lines, collapsible rows and numbered pagination. */
/** Shared with ServerDataTable, like TableSearch, ColumnPicker and AddButton. */
export function TableTitle({ title, description }: { title?: string; description?: string }) {
  return (
    <div className="border-b border-black/8 px-4 py-4 dark:border-line">
      {title ? <h2 className="text-base font-semibold text-fg">{title}</h2> : null}
      {description ? <p className="text-sm text-fg-muted">{description}</p> : null}
    </div>
  );
}

export function TableSearch({ value, onChange, placeholder, label = placeholder, maxLength }: { value: string; onChange: (text: string) => void; placeholder: string; label?: string; maxLength?: number }) {
  return (
    <div className="relative w-full sm:w-72">
      <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-faint" />
      <Input type="search" value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} aria-label={label} className="pl-9" />
    </div>
  );
}

export function DataTable<T>({
  columns,
  rows,
  getRowId,
  title,
  description,
  filters = [],
  toolbarActions,
  onAdd,
  exportFileName,
  pageSizes = [10, 25, 50],
  loading = false,
  compact = false,
  collapsible = false,
  defaultCollapsed = false,
  rowClassName,
  labels: custom,
  className,
}: DataTableProps<T>) {
  const l = { ...tableLabels[useLocale()], ...custom };
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ id: string; order: Order } | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizes[0] ?? 10);
  const [hidden, setHidden] = useState<string[]>([]);
  const [picked, setPicked] = useState<Record<string, string[]>>({});
  const [lines, setLines] = useState<Lines>("1");
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const shown = columns.filter((c) => !hidden.includes(c.id));

  const visible = useMemo(() => {
    const searchable = columns.filter((c) => c.value);
    const byFilter = rows.filter((row) => filters.every((f) => !picked[f.id]?.length || picked[f.id]?.includes(f.value(row))));
    const filtered = query.trim() ? byFilter.filter((row) => matchesQuery(query, searchable.map((c) => String(c.value!(row))).join(" "))) : byFilter;
    const column = sort ? columns.find((c) => c.id === sort.id) : undefined;
    if (!sort || !column?.value) return filtered;
    const get = column.value;
    const sign = sort.order === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const x = get(a);
      const y = get(b);
      return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sign;
    });
  }, [rows, columns, filters, picked, query, sort]);

  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize));
  const current = Math.min(page, pageCount);
  const slice = compact ? visible : visible.slice((current - 1) * pageSize, current * pageSize);
  const colCount = Math.max(shown.length + (collapsible ? 1 : 0), 1);

  const setSortOf = (id: string, order: Order | null) => {
    setSort(order ? { id, order } : null);
    setPage(1);
  };

  const exportCsv = () => {
    const cols = shown.filter((c) => c.value);
    const csv = [cols.map((c) => csvCell(typeof c.header === "string" ? c.header : c.id)).join(","), ...visible.map((row) => cols.map((c) => csvCell(c.value!(row))).join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${exportFileName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const hideRows = collapsible && collapsed;

  return (
    <TooltipProvider>
      <Card className={cn("overflow-hidden p-0", className)}>
        {title || description ? (
          <TableTitle title={title} description={description} />
        ) : null}

        {compact ? null : (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/8 px-4 py-3 dark:border-line">
            <div className="flex flex-wrap items-center gap-2">
              <TableSearch
                value={query}
                onChange={(text) => {
                  setQuery(text);
                  setPage(1);
                }}
                placeholder={l.search}
              />
              {filters.map((f) => (
                <MultiCombobox
                  key={f.id}
                  label={f.label}
                  options={f.options}
                  picked={picked[f.id] ?? []}
                  onChange={(values) => {
                    setPicked((p) => ({ ...p, [f.id]: values }));
                    setPage(1);
                  }}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {columns.some((c) => c.clamp) ? (
                <Select value={lines} onValueChange={(v) => setLines(v as Lines)}>
                  <SelectTrigger className="h-10 w-auto gap-2" aria-label={l.text}>
                    <span className="text-fg-muted">{l.text}</span>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(["1", "2", "3", "all"] as Lines[]).map((n) => (
                      <SelectItem key={n} value={n}>
                        {l.textLines(n === "all" ? n : Number(n))}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : null}
              <ColumnPicker columns={columns} hidden={hidden} onChange={setHidden} label={l.columns} />
              {exportFileName ? (
                <Button variant="outline" onClick={exportCsv}>
                  <DownloadIcon />
                  {l.export}
                </Button>
              ) : null}
              {toolbarActions}
              {onAdd ? <AddButton label={l.add} onClick={onAdd} /> : null}
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-black/[0.02] dark:bg-white/[0.03]">
              <tr>
                {collapsible ? (
                  <th scope="col" className="w-10 px-2 py-1">
                    <Tooltip content={collapsed ? l.showRows : l.hideRows}>
                      <button
                        type="button"
                        onClick={() => setCollapsed((v) => !v)}
                        aria-expanded={!collapsed}
                        aria-label={collapsed ? l.showRows : l.hideRows}
                        className="flex h-9 items-center rounded-lg px-2 text-fg hover:bg-black/5 dark:hover:bg-white/10"
                      >
                        <ChevronDownIcon className={cn("text-lg transition-transform", !collapsed && "rotate-180")} />
                      </button>
                    </Tooltip>
                  </th>
                ) : null}
                {shown.map((c) => {
                  const order = sort?.id === c.id ? sort.order : null;
                  const head = "whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-fg-muted";
                  const menu = c.value || c.hideable !== false;
                  return (
                    <th key={c.id} scope="col" aria-sort={order ? (order === "asc" ? "ascending" : "descending") : undefined} className={cn(head, c.className)}>
                      {menu ? (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button type="button" className={cn("-mx-2 inline-flex items-center gap-1 rounded-md px-2 py-1 uppercase hover:bg-black/5 hover:text-fg dark:hover:bg-white/5", order && "text-fg")}>
                              {c.header}
                              {c.value ? order === "asc" ? <ArrowUpIcon className="text-sm" /> : order === "desc" ? <ArrowDownIcon className="text-sm" /> : <SortIcon className="text-sm opacity-60" /> : <ChevronDownIcon className="text-sm opacity-60" />}
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="start" className="min-w-44 normal-case tracking-normal">
                            {c.value ? (
                              <>
                                <DropdownMenuItem onSelect={() => setSortOf(c.id, "asc")}>
                                  <ArrowUpIcon />
                                  {l.sortAsc}
                                </DropdownMenuItem>
                                <DropdownMenuItem onSelect={() => setSortOf(c.id, "desc")}>
                                  <ArrowDownIcon />
                                  {l.sortDesc}
                                </DropdownMenuItem>
                                {order ? (
                                  <DropdownMenuItem onSelect={() => setSortOf(c.id, null)}>
                                    <CloseIcon />
                                    {l.clearSort}
                                  </DropdownMenuItem>
                                ) : null}
                              </>
                            ) : null}
                            {c.value && c.hideable !== false ? <DropdownMenuSeparator /> : null}
                            {c.hideable !== false ? (
                              <DropdownMenuItem onSelect={() => setHidden((h) => [...h, c.id])}>
                                <EyeOffIcon />
                                {l.hideColumn}
                              </DropdownMenuItem>
                            ) : null}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      ) : (
                        c.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5 dark:divide-white/5">
              {hideRows ? null : loading ? (
                Array.from({ length: 5 }, (_, i) => (
                  <tr key={i}>
                    {collapsible ? <td /> : null}
                    {shown.map((c) => (
                      <td key={c.id} className="px-4 py-3">
                        <Skeleton className="h-5 w-full max-w-48" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : slice.length === 0 ? (
                <tr>
                  <td colSpan={colCount} className="px-4 py-10 text-center text-fg-muted">
                    {l.empty}
                  </td>
                </tr>
              ) : (
                slice.map((row) => (
                  <tr key={getRowId(row)} className={cn("transition-colors hover:bg-black/[0.02] dark:hover:bg-white/[0.03]", rowClassName?.(row))}>
                    {collapsible ? <td className="w-10" /> : null}
                    {shown.map((c) => {
                      const content = c.cell ? c.cell(row) : c.value ? c.value(row) : null;
                      return (
                        <td key={c.id} className={cn("px-4 py-3 align-middle text-fg", c.className)}>
                          {c.clamp ? (
                            <div className={cn("min-w-48 max-w-md", LINES_CLASS[lines])} title={c.value ? String(c.value(row)) : undefined}>
                              {content}
                            </div>
                          ) : content === null || content === undefined || content === "" ? (
                            <span className="text-fg-faint">-</span>
                          ) : (
                            content
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {compact ? null : (
          <Pagination
            page={current}
            pageSize={pageSize}
            pageSizes={pageSizes}
            total={visible.length}
            onPage={setPage}
            onPageSize={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            labels={l}
          />
        )}
      </Card>
    </TooltipProvider>
  );
}

export function ColumnPicker<T>({ columns, hidden, onChange, label }: { columns: DataTableColumn<T>[]; hidden: string[]; onChange: (hidden: string[]) => void; label: string }) {
  const hideable = columns.filter((column) => column.hideable !== false);
  return (
    <MultiCombobox
      label={label}
      icon={<ColumnsIcon />}
      align="end"
      clearable={false}
      options={hideable.map((column) => ({ value: column.id, label: typeof column.header === "string" ? column.header : column.id }))}
      picked={hideable.filter((column) => !hidden.includes(column.id)).map((column) => column.id)}
      onChange={(values) => onChange(hideable.filter((column) => !values.includes(column.id)).map((column) => column.id))}
    />
  );
}

export function AddButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button onClick={onClick} aria-label={label} title={label} className="w-10 px-0">
      <PlusIcon className="text-xl" />
    </Button>
  );
}

const ACTION_TEXT = {
  en: { view: "View", edit: "Edit", delete: "Delete", cancel: "Cancel", deleteTitle: "Delete this item?", deleteDescription: "This cannot be undone." },
  id: { view: "Lihat", edit: "Ubah", delete: "Hapus", cancel: "Batal", deleteTitle: "Hapus data ini?", deleteDescription: "Data yang dihapus tidak bisa dikembalikan." },
};

export type DataTableActionsProps = {
  /** Opens in a new tab. */
  viewHref?: string;
  editHref?: string;
  /** Edit without a link, for example to open a dialog or use the router. */
  onEdit?: () => void;
  /** Shows a trash button that asks for confirmation first. */
  onDelete?: () => void;
  /** Set false when `onDelete` asks for confirmation itself. */
  confirmDelete?: boolean;
  /** Name of the row, added to the button names: "Edit <name>". */
  name?: string;
  /** Extra buttons between edit and delete. */
  children?: ReactNode;
  deleteTitle?: string;
  deleteDescription?: string;
  deleteDisabled?: boolean;
  labels?: Partial<(typeof ACTION_TEXT)["en"]>;
};

/** View / edit / delete icon buttons for the last column of a DataTable row. */
export function DataTableActions({ viewHref, editHref, onEdit, onDelete, confirmDelete = true, name, children, deleteTitle, deleteDescription, deleteDisabled, labels }: DataTableActionsProps) {
  const t = { ...ACTION_TEXT[useLocale()], ...labels };
  const named = (action: string) => (name ? `${action} ${name}` : action);
  const size = "h-11 w-11";
  const editStyle = cn(size, "text-brand-600 hover:bg-brand-600/10 hover:text-brand-700 dark:text-brand-300");
  const trash = (
    <Button variant="ghost" size="icon" aria-label={named(t.delete)} disabled={deleteDisabled} onClick={confirmDelete ? undefined : onDelete} className={cn(size, "text-danger hover:bg-danger/10 hover:text-danger")}>
      <TrashIcon className="text-lg" />
    </Button>
  );
  return (
    <TooltipProvider>
      <div className="flex items-center gap-1">
        {viewHref ? (
          <Tooltip content={t.view}>
            <Button asChild variant="ghost" size="icon" aria-label={named(t.view)} className={cn(size, "text-info hover:bg-info/10 hover:text-info")}>
              <a href={viewHref} target="_blank" rel="noreferrer">
                <ExternalIcon className="text-lg" />
              </a>
            </Button>
          </Tooltip>
        ) : null}
        {editHref ? (
          <Tooltip content={t.edit}>
            <Button asChild variant="ghost" size="icon" aria-label={named(t.edit)} className={editStyle}>
              <a href={editHref}>
                <EditIcon className="text-lg" />
              </a>
            </Button>
          </Tooltip>
        ) : onEdit ? (
          <Tooltip content={t.edit}>
            <Button variant="ghost" size="icon" aria-label={named(t.edit)} onClick={onEdit} className={editStyle}>
              <EditIcon className="text-lg" />
            </Button>
          </Tooltip>
        ) : null}
        {children}
        {onDelete && !confirmDelete ? <Tooltip content={t.delete}>{trash}</Tooltip> : null}
        {onDelete && confirmDelete ? (
          <AlertDialogRoot>
            <Tooltip content={t.delete}>
              <AlertDialogTrigger asChild>{trash}</AlertDialogTrigger>
            </Tooltip>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{deleteTitle ?? t.deleteTitle}</AlertDialogTitle>
                <AlertDialogDescription>{deleteDescription ?? t.deleteDescription}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                <AlertDialogAction onClick={onDelete}>{t.delete}</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialogRoot>
        ) : null}
      </div>
    </TooltipProvider>
  );
}
