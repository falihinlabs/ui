"use client";

import type { ReactNode } from "react";
import { Badge, type BadgeProps } from "./Badge";
import { Button } from "./Button";
import { Checkbox } from "./Checkbox";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "./Command";
import { ChevronDownIcon } from "./icons";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";

/** `tone` draws the option as a chip (as in Badge); `hint` is a short explanation beside it. */
export type MultiComboboxOption = { value: string; label: string; tone?: BadgeProps["tone"]; hint?: string };

export type MultiComboboxProps = {
  label: string;
  /** Icon-only button; `label` becomes its accessible name. */
  icon?: ReactNode;
  /** Set it to use this as a form field: full width, with the label outside the button. */
  id?: string;
  options: MultiComboboxOption[];
  picked: string[];
  onChange: (values: string[]) => void;
  clearable?: boolean;
  align?: "start" | "center" | "end";
  className?: string;
};

const TEXT = {
  en: { choose: "Choose...", search: (name: string) => `Type to search ${name}...`, empty: "Not found.", selected: "selected", clear: "Clear selection" },
  id: { choose: "Pilih...", search: (name: string) => `Ketik untuk cari ${name}...`, empty: "Tidak ditemukan.", selected: "terpilih", clear: "Hapus pilihan" },
};

/** Searchable multi-select. Picked options show as chips on the button; as a filter, 3 or more collapse into a count. */
export function MultiCombobox({ label, icon, id, options, picked, onChange, clearable = true, align, className }: MultiComboboxProps) {
  const text = TEXT[useLocale()];
  const chosen = options.filter((option) => picked.includes(option.value));
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          aria-label={icon ? label : [label, ...chosen.map((option) => option.label)].join(", ")}
          title={icon ? label : undefined}
          className={cn(icon && "w-10 px-0", id && "h-auto min-h-11 w-full justify-start pl-3 pr-2.5 font-normal", className)}
        >
          {icon ?? (
            <>
              {id ? null : label}
              {id && chosen.length === 0 ? <span className="text-fg-faint">{text.choose}</span> : null}
              {chosen.length === 0 ? null : (
                <span className="flex flex-wrap items-center gap-1">
                  {!id && chosen.length > 2 ? <Badge tone="brand">{chosen.length}</Badge> : chosen.map((option) => <Badge key={option.value} tone={option.tone}>{option.label}</Badge>)}
                </span>
              )}
              <ChevronDownIcon className={cn("flex-none text-lg text-fg-faint", id && "ml-auto")} />
            </>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align={align} className={cn("p-0", id && "w-(--radix-popover-trigger-width)")}>
        <Command className="border-0 shadow-none" filter={(value, search) => (value.toLowerCase().includes(search.trim().toLowerCase()) ? 1 : 0)}>
          <CommandInput placeholder={text.search(label.toLowerCase())} />
          <CommandList>
            <CommandEmpty>{text.empty}</CommandEmpty>
            {options.map((option) => {
              const checked = picked.includes(option.value);
              return (
                <CommandItem key={option.value} value={option.label} onSelect={() => onChange(checked ? picked.filter((value) => value !== option.value) : [...picked, option.value])}>
                  <Checkbox checked={checked} tabIndex={-1} aria-hidden className="pointer-events-none" />
                  {option.tone ? <Badge tone={option.tone}>{option.label}</Badge> : option.label}
                  {option.hint ? <span className="min-w-0 text-xs text-fg-muted">{option.hint}</span> : null}
                  {checked ? <span className="sr-only">{text.selected}</span> : null}
                </CommandItem>
              );
            })}
          </CommandList>
          {clearable && picked.length > 0 ? (
            <Button variant="ghost" onClick={() => onChange([])} className="h-11 rounded-none border-t border-line">{text.clear}</Button>
          ) : null}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
