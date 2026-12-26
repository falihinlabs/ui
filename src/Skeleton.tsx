import type { HTMLAttributes } from "react";
import { cn } from "./lib/cn";

export type SkeletonProps = HTMLAttributes<HTMLDivElement> & {
  /** Set false to turn off the shimmer, for example in long lists or for people sensitive to motion. */
  still?: boolean;
};

export function Skeleton({ className, still, ...props }: SkeletonProps) {
  return <div aria-hidden="true" className={cn(still ? "bg-black/10 dark:bg-white/10" : "skeleton-shimmer", "rounded", className)} {...props} />;
}

/** Several lines of text; the last one is shorter. */
export function SkeletonText({ lines = 3, still, className }: { lines?: number; still?: boolean; className?: string }) {
  return (
    <div className={cn("grid gap-2", className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} still={still} className={cn("h-3", i === lines - 1 && lines > 1 ? "w-2/3" : "w-full")} />
      ))}
    </div>
  );
}
