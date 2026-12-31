"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Button } from "./Button";
import { addDays, addMonths, clampDate, formatDate, isDate, today, weekday, weeksOf } from "./calendar";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover";

export type DatePickerProps = {
  id?: string;
  /** Name of the form field. It sends `YYYY-MM-DD`, as `<input type="date">` does. */
  name?: string;
  /** `YYYY-MM-DD`, or an empty text. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** First day that can be picked, `YYYY-MM-DD`. */
  min?: string;
  /** Last day that can be picked, `YYYY-MM-DD`. */
  max?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  invalid?: boolean;
  /** Shows a button that empties the field. Default: when it is not `required`. */
  clearable?: boolean;
  className?: string;
};

const TEXT = {
  en: { choose: "Choose a date", previous: "Previous month", next: "Next month", today: "Today", clear: "Clear", language: "en-US", firstDay: 0 },
  id: { choose: "Pilih tanggal", previous: "Bulan sebelumnya", next: "Bulan berikutnya", today: "Hari ini", clear: "Hapus", language: "id-ID", firstDay: 1 },
};

/** Date field with a calendar. Keys: arrows move by day and week, Page Up and Page Down by month, with Shift by year. */
export function DatePicker({ id, name, value: controlled, defaultValue = "", onValueChange, min, max, placeholder, required, disabled, invalid, clearable = !required, className }: DatePickerProps) {
  const text = TEXT[useLocale()];
  const [own, setOwn] = useState(defaultValue);
  const value = controlled ?? own;
  const picked = isDate(value) ? value : "";
  const [open, setOpen] = useState(false);
  /** The day the keyboard is on; its month is the one shown. */
  const [day, setDay] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const grid = useRef<HTMLTableElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (moved.current) grid.current?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)?.focus();
    moved.current = false;
  }, [day]);

  function toggle(next: boolean) {
    if (next) setDay(clampDate(picked || today(), min, max));
    setOpen(next);
  }
  function pick(next: string) {
    if (controlled === undefined) setOwn(next);
    if (next !== value) onValueChange?.(next);
    setOpen(false);
  }
  function onKeyDown(event: KeyboardEvent) {
    const moves: Record<string, () => string> = {
      ArrowLeft: () => addDays(day, -1),
      ArrowRight: () => addDays(day, 1),
      ArrowUp: () => addDays(day, -7),
      ArrowDown: () => addDays(day, 7),
      Home: () => addDays(day, -((weekday(day) - text.firstDay + 7) % 7)),
      End: () => addDays(day, 6 - ((weekday(day) - text.firstDay + 7) % 7)),
      PageUp: () => addMonths(day, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(day, event.shiftKey ? 12 : 1),
    };
    const next = moves[event.key]?.();
    if (!next) return;
    event.preventDefault();
    moved.current = true;
    setDay(clampDate(next, min, max));
  }

  const now = open ? today() : "";
  const outside = (date: string) => (min !== undefined && date < min) || (max !== undefined && date > max);
  const step = (months: number) => clampDate(addMonths(day, months), min, max);
  const weeks = open ? weeksOf(day, text.firstDay) : [];

  return (
    <div className={cn("relative", className)}>
      {/* Carries the value and the browser's own "fill in this field" message. */}
      <input tabIndex={-1} aria-hidden="true" name={name} value={picked} required={required} disabled={disabled} onChange={() => {}} onFocus={() => trigger.current?.focus()} className="pointer-events-none absolute inset-0 h-full w-full opacity-0" />
      <Popover open={open} onOpenChange={toggle}>
        <PopoverTrigger asChild>
          <button
            ref={trigger}
            type="button"
            id={id}
            disabled={disabled}
            aria-invalid={invalid || undefined}
            aria-describedby={id && picked ? `${id}-value` : undefined}
            className={cn(
              "relative flex h-10 w-full items-center justify-between gap-2 rounded-lg border border-black/10 bg-bg pl-3 pr-2.5 text-left text-sm text-fg transition-colors",
              "focus-visible:border-brand-500 focus-visible:outline-2 focus-visible:outline-brand-500/30",
              "disabled:cursor-not-allowed disabled:bg-bg-muted disabled:opacity-60 dark:border-line",
              invalid && "border-danger focus-visible:border-danger focus-visible:outline-danger/30",
            )}
          >
            <span id={id && `${id}-value`} className={cn("truncate", !picked && "text-fg-faint")}>
              {picked ? formatDate(picked, text.language, { dateStyle: "long" }) : (placeholder ?? text.choose)}
            </span>
            <CalendarIcon className="flex-none text-lg text-fg-faint" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          className="w-auto"
          aria-label={text.choose}
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            grid.current?.querySelector<HTMLButtonElement>(`[data-day="${day}"]`)?.focus();
          }}
        >
          {open ? (
            <>
              <div className="mb-2 flex items-center justify-between gap-2">
                <Button variant="ghost" size="icon" aria-label={text.previous} disabled={outside(addDays(`${day.slice(0, 7)}-01`, -1))} onClick={() => setDay(step(-1))}><ChevronLeftIcon className="text-lg" /></Button>
                <p aria-live="polite" className="text-sm font-semibold">{formatDate(day, text.language, { month: "long", year: "numeric" })}</p>
                <Button variant="ghost" size="icon" aria-label={text.next} disabled={outside(`${addMonths(day, 1).slice(0, 7)}-01`)} onClick={() => setDay(step(1))}><ChevronRightIcon className="text-lg" /></Button>
              </div>
              <table ref={grid} role="grid" onKeyDown={onKeyDown} className="border-collapse text-sm">
                <thead>
                  <tr>
                    {weeks[0]?.map((date) => (
                      <th key={date} scope="col" abbr={formatDate(date, text.language, { weekday: "long" })} className="h-8 w-9 text-xs font-normal text-fg-faint">
                        {formatDate(date, text.language, { weekday: "short" }).slice(0, 2)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {weeks.map((week) => (
                    <tr key={week[0]}>
                      {week.map((date) => {
                        const other = date.slice(0, 7) !== day.slice(0, 7);
                        return (
                          <td key={date} role="gridcell" aria-selected={date === picked} className="p-0.5">
                            {other ? null : (
                              <button
                                type="button"
                                data-day={date}
                                tabIndex={date === day ? 0 : -1}
                                disabled={outside(date)}
                                aria-label={formatDate(date, text.language, { dateStyle: "full" })}
                                aria-current={date === now ? "date" : undefined}
                                onClick={() => pick(date)}
                                className={cn(
                                  "grid h-9 w-9 place-items-center rounded-lg tabular-nums focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brand-500 disabled:pointer-events-none disabled:opacity-30",
                                  date === picked ? "bg-brand-600 font-semibold text-white" : "hover:bg-bg-muted",
                                  date === now && date !== picked && "font-bold text-brand-600 ring-1 ring-inset ring-line dark:text-brand-300",
                                )}
                              >
                                {Number(date.slice(8))}
                              </button>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="mt-2 flex justify-between">
                <Button variant="ghost" size="sm" disabled={outside(now)} onClick={() => pick(now)}>{text.today}</Button>
                {clearable && picked ? <Button variant="ghost" size="sm" onClick={() => pick("")}>{text.clear}</Button> : null}
              </div>
            </>
          ) : null}
        </PopoverContent>
      </Popover>
    </div>
  );
}
