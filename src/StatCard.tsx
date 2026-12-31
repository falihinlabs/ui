import type { ElementType, ReactNode } from "react";
import { Card } from "./Card";
import { cn } from "./lib/cn";
import { Progress } from "./Progress";

export type StatCardProps = {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  /** Small text under the value, such as the period. */
  note?: ReactNode;
  /** 0 to 100, shown as a bar. */
  percent?: number;
  /** Makes the whole card a link. */
  href?: string;
  /** The link of your router, such as `Link` of Next.js. Default: `a`. */
  linkAs?: ElementType;
  /** Red border and icon for a number that needs attention. */
  alert?: boolean;
  className?: string;
};

/** One number with its label, for dashboards. */
export function StatCard({ label, value, icon, note, percent, href, linkAs: Link = "a", alert, className }: StatCardProps) {
  return (
    <Card className={cn("relative flex min-w-0 flex-col gap-1", href && "transition-colors hover:bg-bg-muted has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand-500", alert && "border-danger dark:border-danger", className)}>
      <p className="flex items-center gap-2 text-sm text-fg-muted">
        {icon ? <span className={cn("flex-none text-lg", alert ? "text-danger" : "text-fg-faint")}>{icon}</span> : null}
        {href ? <Link href={href} className="outline-none after:absolute after:inset-0">{label}</Link> : label}
      </p>
      <p className="text-2xl font-bold tabular-nums text-fg">{value}</p>
      {percent === undefined ? null : <Progress value={percent} size="sm" tone={alert ? "danger" : "brand"} aria-label={label} className="my-1" />}
      {note ? <p className="text-xs text-fg-muted">{note}</p> : null}
    </Card>
  );
}
