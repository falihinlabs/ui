"use client";

import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, KeyboardEvent, LiHTMLAttributes, ReactNode } from "react";
import { cn } from "./lib/cn";

const listVariants = cva("text-sm text-fg", {
  variants: {
    // plain: no decoration. divided: separated by lines. card: solid box with separating lines.
    variant: {
      plain: "",
      divided: "divide-y divide-black/8 dark:divide-line",
      card: "divide-y divide-black/8 overflow-hidden rounded-xl border border-black/8 bg-bg dark:divide-line dark:border-line",
    },
  },
  defaultVariants: { variant: "card" },
});

export type ListProps = HTMLAttributes<HTMLUListElement> & VariantProps<typeof listVariants>;

export function List({ className, variant, ...props }: ListProps) {
  return <ul className={cn(listVariants({ variant }), className)} {...props} />;
}

export type ListItemProps = LiHTMLAttributes<HTMLLIElement> & {
  /** Left of the content, such as an avatar or icon. */
  leading?: ReactNode;
  /** At the right end, such as a badge or number. */
  trailing?: ReactNode;
  /** Hover effect and pointer cursor. On by default when `onClick` is given. */
  interactive?: boolean;
  /** Marks the selected item. */
  selected?: boolean;
};

export function ListItem({ className, leading, trailing, interactive, selected, children, onClick, onKeyDown, ...props }: ListItemProps) {
  const clickable = interactive || Boolean(onClick);

  // Clickable items must work with the keyboard too.
  function handleKeyDown(event: KeyboardEvent<HTMLLIElement>) {
    onKeyDown?.(event);
    if (onClick && !event.defaultPrevented && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      event.currentTarget.click();
    }
  }

  return (
    <li
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      aria-current={selected || undefined}
      onClick={onClick}
      onKeyDown={clickable ? handleKeyDown : onKeyDown}
      className={cn(
        "flex items-center gap-3 px-3 py-2.5",
        clickable && "cursor-pointer transition-colors hover:bg-bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500",
        selected && "bg-brand-600/10 font-medium text-brand-700 hover:bg-brand-600/10 dark:text-brand-300",
        className,
      )}
      {...props}
    >
      {leading ? <span className="flex-none">{leading}</span> : null}
      <span className="min-w-0 flex-1">{children}</span>
      {trailing ? <span className="flex-none text-fg-muted">{trailing}</span> : null}
    </li>
  );
}
