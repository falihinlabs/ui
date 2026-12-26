"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { ChevronDownIcon } from "./icons";
import { cn } from "./lib/cn";

const accordionVariants = cva("w-full", {
  variants: {
    // boxed: one solid container that hides the background. line: transparent, with only a bottom border.
    variant: {
      boxed:
        "overflow-hidden rounded-xl border border-black/8 bg-bg dark:border-line [&>:last-child]:border-b-0 [&_.accordion-trigger]:px-4 [&_.accordion-body]:border-t [&_.accordion-body]:border-black/8 [&_.accordion-body]:bg-bg-subtle [&_.accordion-body]:px-4 [&_.accordion-body]:py-3.5 dark:[&_.accordion-body]:border-line",
      line: "[&_.accordion-body]:pb-4",
    },
  },
  defaultVariants: { variant: "boxed" },
});

export type AccordionProps = ComponentProps<typeof AccordionPrimitive.Root> & VariantProps<typeof accordionVariants>;

/** `variant`: boxed (default, solid background) or line (transparent). */
export function Accordion({ className, variant, ...props }: AccordionProps) {
  return <AccordionPrimitive.Root className={cn(accordionVariants({ variant }), className)} {...props} />;
}

export function AccordionItem({ className, ...props }: ComponentProps<typeof AccordionPrimitive.Item>) {
  return <AccordionPrimitive.Item className={cn("border-b border-black/8 dark:border-line", className)} {...props} />;
}

export function AccordionTrigger({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "accordion-trigger group flex flex-1 items-center justify-between gap-2 py-4 text-left text-sm font-semibold text-fg transition-colors hover:text-brand-700",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:pointer-events-none disabled:opacity-50",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="flex-none text-lg text-fg-faint transition-transform group-data-[state=open]:rotate-180" />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({ className, children, ...props }: ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content className="accordion-content overflow-hidden text-sm text-fg-muted" {...props}>
      <div className={cn("accordion-body", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}
