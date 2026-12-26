import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "./lib/cn";

const barVariants = cva("h-full rounded-full transition-[width] duration-300 ease-out", {
  variants: {
    tone: { brand: "bg-brand-600", success: "bg-success", warning: "bg-warning", danger: "bg-danger", info: "bg-info" },
  },
  defaultVariants: { tone: "brand" },
});

export type ProgressProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof barVariants> & {
    /** 0 to `max`. Without `value` the bar keeps moving (indeterminate). */
    value?: number;
    max?: number;
    /** Shows the percentage on the right. */
    showValue?: boolean;
  };

export function Progress({ className, tone, value, max = 100, showValue, ...props }: ProgressProps) {
  const indeterminate = value === undefined;
  const percent = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        className={cn("relative h-2 w-full overflow-hidden rounded-full bg-bg-muted", className)}
        {...props}
      >
        <div className={cn(barVariants({ tone }), indeterminate && "progress-indeterminate absolute w-1/3")} style={indeterminate ? undefined : { width: `${percent}%` }} />
      </div>
      {showValue && !indeterminate ? <span className="w-10 flex-none text-right text-xs tabular-nums text-fg-muted">{Math.round(percent)}%</span> : null}
    </div>
  );
}
