import type { TableHTMLAttributes } from "react";
import { cn } from "./lib/cn";

/** A styled `<table>` for data that does not change; write `thead`, `tbody`, `tr`, `th` and `td` inside. Wide tables scroll sideways. For search, sorting and pages use DataTable. */
export function Table({ className, "aria-label": label, ...props }: TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div tabIndex={0} role="region" aria-label={label} className="w-full overflow-x-auto rounded-xl border border-black/8 focus-visible:outline-2 focus-visible:outline-brand-500 dark:border-line">
      <table
        aria-label={label}
        className={cn(
          "w-full text-left text-sm [&_td]:px-4 [&_td]:py-3 [&_td]:align-top [&_th]:px-4 [&_th]:py-2.5 [&_th]:font-semibold",
          "[&_caption]:sr-only [&_thead]:bg-bg-muted [&_thead]:text-fg-muted [&_tbody_tr]:border-t [&_tbody_tr]:border-line [&_tfoot]:border-t [&_tfoot]:border-line [&_tfoot]:font-semibold",
          className,
        )}
        {...props}
      />
    </div>
  );
}
