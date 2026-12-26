"use client";

import type { ReactNode } from "react";
import { CloseIcon, SearchIcon } from "./icons";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";

export type Option<V extends string> = { value: V; label: string };

type Dropdown<V extends string> = { label: string; value: V; options: readonly Option<V>[]; onChange: (value: V) => void };

function Choice<V extends string>({ label, value, options, onChange }: Dropdown<V>) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as V)}>
      <SelectTrigger aria-label={label} className="w-auto min-w-36 shrink-0">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const TEXT = {
  en: { search: "Search", clear: "Clear search" },
  id: { search: "Cari", clear: "Hapus pencarian" },
};

/** Search field with a filter and a sort menu on its right. */
export function SearchFilterBar<F extends string, S extends string>({
  query,
  onQueryChange,
  placeholder: customPlaceholder,
  filter,
  sort,
  trailing,
  className,
}: {
  query: string;
  onQueryChange: (query: string) => void;
  placeholder?: string;
  filter?: Dropdown<F>;
  sort?: Dropdown<S>;
  trailing?: ReactNode;
  className?: string;
}) {
  const text = TEXT[useLocale()];
  const placeholder = customPlaceholder ?? text.search;
  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <div className="relative min-w-0 flex-1 basis-48">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-fg-faint" />
        <input
          type="text"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={cn(
            "h-10 w-full cursor-text rounded-lg border border-black/10 bg-bg pl-9 pr-9 text-sm text-fg placeholder:text-fg-faint transition-colors",
            "focus-visible:border-brand-500 focus-visible:outline-2 focus-visible:outline-brand-500/30 dark:border-line",
          )}
        />
        {query ? (
          <button
            type="button"
            aria-label={text.clear}
            title={text.clear}
            onClick={() => onQueryChange("")}
            className="absolute right-2 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-md text-fg-faint hover:bg-bg-muted hover:text-fg"
          >
            <CloseIcon />
          </button>
        ) : null}
      </div>
      {filter ? <Choice {...filter} /> : null}
      {sort ? <Choice {...sort} /> : null}
      {trailing}
    </div>
  );
}
