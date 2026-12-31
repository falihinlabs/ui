import type { ElementType } from "react";
import { ChevronRightIcon } from "./icons";
import { cn } from "./lib/cn";

/** Without `href` the item is plain text. */
export type BreadcrumbItem = { label: string; href?: string };

export type BreadcrumbProps = {
  /** From the first page to the current one. The last item is the current page. */
  items: BreadcrumbItem[];
  /** The link of your router, such as `Link` of Next.js. Default: `a`. */
  linkAs?: ElementType;
  className?: string;
};

/** The path to the current page. */
export function Breadcrumb({ items, linkAs: Link = "a", className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-sm text-fg-muted", className)}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map(({ label, href }, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${index}-${label}`} className="flex min-w-0 items-center gap-1.5">
              {index > 0 ? <ChevronRightIcon className="flex-none text-fg-faint" /> : null}
              {last ? (
                <span aria-current="page" className="truncate font-semibold text-fg">{label}</span>
              ) : href ? (
                <Link href={href} className="truncate rounded underline-offset-4 hover:text-fg hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500">{label}</Link>
              ) : (
                <span className="truncate">{label}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
