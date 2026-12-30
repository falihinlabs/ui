"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";

/** `id` is the id of the heading on the page. */
export type TableOfContentsItem = { id: string; text: string };

const TITLE = { en: "On this page", id: "Di halaman ini" };
const RELEASE = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

/** Links to the headings of a page, with a mark on the part being read. */
export function TableOfContents({ items, title, className }: { items: TableOfContentsItem[]; title?: string; className?: string }) {
  const locale = useLocale();
  const heading = title ?? TITLE[locale];
  const [active, setActive] = useState(items[0]?.id);
  // A clicked part keeps its mark until the reader scrolls: the last parts can be too short to reach the top.
  const picked = useRef<string | null>(null);

  useEffect(() => {
    const update = () => {
      if (picked.current) return setActive(picked.current);
      const line = window.innerHeight * 0.3;
      const passed = items.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive((passed.at(-1) ?? items[0])?.id);
    };
    const release = () => {
      picked.current = null;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    for (const name of RELEASE) window.addEventListener(name, release, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      for (const name of RELEASE) window.removeEventListener(name, release);
    };
  }, [items]);

  if (items.length === 0) return null;
  return (
    <nav aria-label={heading} className={cn("rounded-xl border border-line bg-bg p-4 text-sm text-fg", className)}>
      <p className="mb-2 font-bold">{heading}</p>
      <ul>
        {items.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={() => {
                picked.current = id;
                setActive(id);
              }}
              aria-current={id === active ? "location" : undefined}
              className={cn(
                "block border-l-2 py-1.5 pl-3 focus-visible:outline-2 focus-visible:outline-brand-500",
                id === active ? "border-brand-600 font-semibold" : "border-line text-fg-muted hover:text-fg",
              )}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
