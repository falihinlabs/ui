import type { TextareaHTMLAttributes } from "react";
import { cn } from "./lib/cn";

const resizeClass = { none: "resize-none", y: "resize-y", x: "resize-x", both: "resize" } as const;

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  invalid?: boolean;
  /** Direction of the resize handle. Without it the browser default (both) applies. */
  resize?: keyof typeof resizeClass;
  /** Minimum height in rows, so it cannot be dragged too small. */
  minRows?: number;
  /** Maximum height in rows. Beyond it the textarea scrolls. */
  maxRows?: number;
};

// One text-sm row is 1.25rem, plus the vertical padding py-2 (1rem) and the border (2px).
const rowsToHeight = (rows: number) => `calc(${rows} * 1.25rem + 1rem + 2px)`;

export function Textarea({ className, invalid, resize, minRows, maxRows, rows = 4, style, ...props }: TextareaProps) {
  return (
    <textarea
      rows={rows}
      aria-invalid={invalid || undefined}
      style={{ minHeight: minRows ? rowsToHeight(minRows) : undefined, maxHeight: maxRows ? rowsToHeight(maxRows) : undefined, ...style }}
      className={cn(
        "w-full rounded-lg border border-black/10 bg-bg px-3 py-2 text-sm text-fg placeholder:text-fg-faint transition-colors",
        "focus-visible:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-500/30",
        "disabled:cursor-not-allowed disabled:bg-bg-muted disabled:opacity-60 dark:border-line",
        invalid && "border-danger focus-visible:border-danger focus-visible:outline-danger/30",
        resize && resizeClass[resize],
        className,
      )}
      {...props}
    />
  );
}
