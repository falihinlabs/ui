import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "./lib/cn";

const barVariants = cva("h-full rounded-full transition-[width] duration-300 ease-out", {
  variants: {
    tone: { brand: "bg-brand-600", success: "bg-success", warning: "bg-warning", danger: "bg-danger", info: "bg-info" },
  },
  defaultVariants: { tone: "brand" },
});

const HEIGHTS = { sm: "h-1", md: "h-2", lg: "h-3" };

export type ProgressProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof barVariants> & {
    /** 0 to `max`. Without `value` the bar keeps moving (indeterminate). */
    value?: number;
    max?: number;
    /** Shows the percentage on the right. */
    showValue?: boolean;
    /** Thickness of the bar. Default "md". */
    size?: keyof typeof HEIGHTS;
  };

export function Progress({ className, tone, value, max = 100, showValue, size = "md", ...props }: ProgressProps) {
  const indeterminate = value === undefined;
  const percent = indeterminate ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div className="flex items-center gap-3">
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : value}
        className={cn("relative w-full overflow-hidden rounded-full bg-bg-muted", HEIGHTS[size], className)}
        {...props}
      >
        <div className={cn(barVariants({ tone }), indeterminate && "progress-indeterminate absolute w-1/3")} style={indeterminate ? undefined : { width: `${percent}%` }} />
      </div>
      {showValue && !indeterminate ? <span className="w-10 flex-none text-right text-xs tabular-nums text-fg-muted">{Math.round(percent)}%</span> : null}
    </div>
  );
}

const STROKES = { brand: "stroke-brand-600", success: "stroke-success", warning: "stroke-warning", danger: "stroke-danger", info: "stroke-info", current: "stroke-current" };
/** Width of the drawing, thickness of the ring in a 40 x 40 drawing, and the size of the text. */
const CIRCLES = { sm: ["h-5 w-5", 5, ""], md: ["h-10 w-10", 4, "text-[10px]"], lg: ["h-20 w-20", 3.5, "text-lg"] } as const;

export type ProgressCircleProps = HTMLAttributes<HTMLDivElement> & {
  /** 0 to `max`. Without `value` the circle spins. */
  value?: number;
  max?: number;
  /** `current` takes the text color, for a spinner inside a button. */
  tone?: keyof typeof STROKES;
  size?: keyof typeof CIRCLES;
  /** Shows the percentage in the middle; not in `sm`, where it does not fit. */
  showValue?: boolean;
};

/** Progress as a ring. Without `value` it is a spinner. Give it an `aria-label` that says what is loading. */
export function ProgressCircle({ className, value, max = 100, tone = "brand", size = "md", showValue, ...props }: ProgressCircleProps) {
  const spinning = value === undefined;
  const percent = spinning ? 25 : Math.min(100, Math.max(0, (value / max) * 100));
  const [box, thickness, text] = CIRCLES[size];
  const ring = { cx: 20, cy: 20, r: 20 - thickness / 2, fill: "none", strokeWidth: thickness };
  return (
    <div role="progressbar" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} className={cn("relative inline-grid flex-none place-items-center", box, className)} {...props}>
      <svg viewBox="0 0 40 40" aria-hidden="true" className={cn("h-full w-full", spinning ? "progress-spin" : "-rotate-90")}>
        <circle {...ring} className={tone === "current" ? "stroke-current opacity-25" : "stroke-bg-muted"} />
        {percent > 0 ? <circle {...ring} pathLength={100} strokeDasharray={`${percent} 100`} strokeLinecap="round" className={cn(STROKES[tone], "transition-[stroke-dasharray] duration-300 ease-out")} /> : null}
      </svg>
      {showValue && !spinning && size !== "sm" ? <span className={cn("absolute font-semibold tabular-nums text-fg", text)}>{Math.round(percent)}%</span> : null}
    </div>
  );
}
