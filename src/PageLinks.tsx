"use client";

import type { ElementType, ReactNode } from "react";
import { buttonVariants } from "./Button";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";
import { pageRange } from "./pageRange";

const TEXT = {
  en: { pages: "Pages", page: "Page", previous: "Previous page", next: "Next page" },
  id: { pages: "Halaman", page: "Halaman", previous: "Halaman sebelumnya", next: "Halaman berikutnya" },
};

export type PageLinksProps = {
  page: number;
  pages: number;
  /** Address of a page, with `{page}` in the place of its number. A server component must use text, not a function. */
  href: string | ((page: number) => string);
  /** The link of your router, such as `Link` of Next.js. */
  linkAs?: ElementType;
  className?: string;
};

/** Numbered pages where every page is a link, so it can be shared and found by search engines. */
export function PageLinks({ page, pages, href, linkAs: Link = "a", className }: PageLinksProps) {
  const text = TEXT[useLocale()];
  if (pages < 2) return null;
  const link = (to: number, label: string, children: ReactNode) => (
    <Link href={typeof href === "function" ? href(to) : href.replaceAll("{page}", String(to))} aria-label={label} className={cn(buttonVariants({ variant: "outline", size: "icon" }), "w-auto min-w-9 px-2")}>
      {children}
    </Link>
  );
  return (
    <nav aria-label={text.pages} className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-1.5">
        {page > 1 ? <li>{link(page - 1, text.previous, <ChevronLeftIcon className="text-lg" />)}</li> : null}
        {pageRange(page, pages).map((number, index) => (
          <li key={number ?? `gap-${index}`}>
            {number === null ? (
              <span className="px-1 text-sm text-fg-muted">…</span>
            ) : number === page ? (
              <span aria-current="page" className={cn(buttonVariants({ size: "icon" }), "w-auto min-w-9 px-2")}><span className="sr-only">{text.page} </span>{number}</span>
            ) : (
              link(number, `${text.page} ${number}`, number)
            )}
          </li>
        ))}
        {page < pages ? <li>{link(page + 1, text.next, <ChevronRightIcon className="text-lg" />)}</li> : null}
      </ul>
    </nav>
  );
}
