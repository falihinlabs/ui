import type { HTMLAttributes } from "react";
import { cn } from "./lib/cn";

type MarqueeProps = HTMLAttributes<HTMLDivElement> & {
  /** Seconds for one full loop. Smaller is faster. */
  duration?: number;
  reverse?: boolean;
  vertical?: boolean;
  /** Also pauses while something inside has the keyboard focus. */
  pauseOnHover?: boolean;
};

/** Content that scrolls without a break. It is duplicated for a seamless loop; the copy is hidden from screen readers. */
export function Marquee({ className, children, duration = 30, reverse = false, vertical = false, pauseOnHover = true, ...props }: MarqueeProps) {
  const group = cn("flex shrink-0 gap-4", vertical ? "flex-col pb-4" : "pr-4");
  return (
    <div className={cn("group overflow-hidden", className)} {...props}>
      <div
        className={cn("marquee-track flex w-max", vertical ? "marquee-y flex-col" : "marquee-x", pauseOnHover && "group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused]")}
        style={{ animationDuration: `${duration}s`, animationDirection: reverse ? "reverse" : "normal" }}
      >
        <div className={group}>{children}</div>
        <div className={group} aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}
