"use client";

import { useId, useState } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./Command";
import { Skeleton } from "./Skeleton";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";
import { CheckIcon, ChevronDownIcon } from "./icons";
import { visibleOptions, type ComboboxOption } from "./comboboxOptions";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";


export type ComboboxProps = {
  options: ComboboxOption[];
  name?: string;
  id?: string;
  defaultValue?: string;
  value?: string;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  clearable?: boolean;
  limit?: number;
  step?: number;
  loading?: boolean;
  onSearch?: (text: string) => void;
  invalid?: boolean;
  className?: string;
  onValueChange?: (value: string) => void;
};

const TEXT = {
  en: { choose: "Choose...", search: "Search...", empty: "No results.", more: (count: number, left: number) => `Show ${count} more (${left.toLocaleString("en-US")} left)` },
  id: { choose: "Pilih...", search: "Cari...", empty: "Tidak ada hasil.", more: (count: number, left: number) => `Lihat ${count} lainnya (${left.toLocaleString("id-ID")} tersisa)` },
};

export function Combobox({
  options,
  name,
  id,
  defaultValue = "",
  value,
  placeholder: customPlaceholder,
  searchPlaceholder: customSearchPlaceholder,
  emptyMessage: customEmptyMessage,
  clearable = true,
  limit,
  step = 50,
  loading,
  onSearch,
  invalid,
  className,
  onValueChange,
}: ComboboxProps) {
  const text = TEXT[useLocale()];
  const placeholder = customPlaceholder ?? text.choose;
  const searchPlaceholder = customSearchPlaceholder ?? text.search;
  const emptyMessage = customEmptyMessage ?? text.empty;
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [visible, setVisible] = useState(limit ?? 0);
  const [internal, setInternal] = useState(defaultValue);
  const selected = value ?? internal;
  const current = options.find((option) => option.value === selected);

  const { shown, hidden } = visibleOptions(options, limit, visible, search);

  function choose(next: string) {
    setInternal(next);
    onValueChange?.(next);
    setOpen(false);
  }

  function toggle(next: boolean) {
    setOpen(next);
    if (!next) {
      setSearch("");
      setVisible(limit ?? 0);
      onSearch?.("");
    }
  }

  return (
    <Popover open={open} onOpenChange={toggle}>
      {name ? <input type="hidden" name={name} value={selected} /> : null}
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-invalid={invalid || undefined}
          className={cn(
            "flex h-10 w-full cursor-pointer items-center gap-2 rounded-lg border border-black/10 bg-bg pl-3 pr-2.5 text-left text-sm transition-colors dark:border-line",
            "focus-visible:border-brand-500 focus-visible:outline-2 focus-visible:outline-brand-500/30",
            invalid && "border-danger",
            className,
          )}
        >
          <span className={cn("min-w-0 flex-1 truncate", current ? "text-fg" : "text-fg-faint")}>{current ? current.label : placeholder}</span>
          <ChevronDownIcon className="flex-none text-lg text-fg-muted" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--radix-popover-trigger-width) min-w-56 p-0">
        <Command id={listId} shouldFilter={!onSearch}>
          <CommandInput placeholder={searchPlaceholder} value={search}
            onValueChange={(text) => {
              setSearch(text);
              onSearch?.(text);
            }}
          />
          <CommandList>
            {loading ? null : <CommandEmpty>{emptyMessage}</CommandEmpty>}
            <CommandGroup>
              {loading
                ? Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="mx-2 my-2 h-5 rounded" />)
                : null}
              {clearable && !loading ? (
                <CommandItem value="__none__" keywords={["kosong", "hapus"]} onSelect={() => choose("")}>
                  <span className="flex-1 text-fg-muted">-</span>
                  {selected === "" ? <CheckIcon className="text-brand-600" /> : null}
                </CommandItem>
              ) : null}
              {(loading ? [] : shown).map((option) => (
                <CommandItem key={option.value} value={option.label} keywords={[option.value]} onSelect={() => choose(option.value)}>
                  <span className="flex-1 truncate">{option.label}</span>
                  {selected === option.value ? <CheckIcon className="text-brand-600" /> : null}
                </CommandItem>
              ))}
              {hidden > 0 && !loading ? (
                <CommandItem value="__more__" onSelect={() => setVisible((count) => count + step)}>
                  <span className="flex-1 font-semibold text-brand-600">{text.more(Math.min(step, hidden), hidden)}</span>
                </CommandItem>
              ) : null}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
