import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ImgHTMLAttributes } from "react";
import { cn } from "./lib/cn";

const cardVariants = cva("rounded-xl p-4", {
  variants: {
    variant: {
      default: "border border-black/8 bg-bg shadow-sm dark:border-line",
      outline: "border border-black/15 bg-transparent dark:border-line",
      muted: "border border-transparent bg-bg-subtle",
      elevated: "border border-black/5 bg-bg shadow-lg dark:border-line dark:shadow-black/40",
    },
    interactive: {
      true: "transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md",
      false: "",
    },
  },
  defaultVariants: { variant: "default", interactive: false },
});

export type CardProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof cardVariants>;

/** `variant`: default | outline | muted | elevated. `interactive`: lifts slightly on hover (for clickable cards). */
export function Card({ className, variant, interactive, ...props }: CardProps) {
  return <div className={cn(cardVariants({ variant, interactive }), className)} {...props} />;
}

/** Full-width image at the top edge of the card (covers the Card padding). */
export function CardImage({ className, alt = "", ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return <img alt={alt} className={cn("-mx-4 -mt-4 mb-4 aspect-video w-[calc(100%+2rem)] max-w-none rounded-t-xl object-cover", className)} {...props} />;
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mb-3 flex flex-col gap-1", className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn("text-base font-semibold text-fg", className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("text-sm text-fg-muted", className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("text-sm text-fg", className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("mt-4 flex items-center gap-2", className)} {...props} />;
}
