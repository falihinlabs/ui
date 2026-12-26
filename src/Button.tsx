import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "./lib/cn";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        solid: "bg-brand-600 text-white shadow-sm shadow-brand-600/30 ring-1 ring-inset ring-white/15 hover:bg-brand-700 hover:shadow-md hover:shadow-brand-600/30",
        outline: "border border-black/15 bg-white text-fg shadow-sm hover:border-black/25 hover:bg-black/4 dark:bg-transparent dark:border-line dark:shadow-none dark:hover:border-fg-faint dark:hover:bg-white/5",
        ghost: "text-fg-muted hover:bg-black/4 hover:text-fg dark:hover:bg-white/5",
        danger: "bg-danger text-white shadow-sm shadow-danger/30 ring-1 ring-inset ring-white/15 hover:bg-danger/90 hover:shadow-md hover:shadow-danger/30",
      },
      // Without `shadow`, the shadow follows `variant`. tailwind-merge in `cn` also overrides the hover classes.
      shadow: {
        none: "shadow-none hover:shadow-none",
        sm: "shadow-sm hover:shadow-sm",
        md: "shadow-md hover:shadow-md",
        lg: "shadow-lg hover:shadow-lg",
      },
      size: {
        sm: "h-8 px-3",
        md: "h-10 px-4",
        lg: "h-11 px-6",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: { variant: "solid", size: "md" },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, shadow, asChild = false, type = "button", ...props }: ButtonProps) {
  const Component = asChild ? Slot : "button";
  return <Component type={asChild ? undefined : type} className={cn(buttonVariants({ variant, size, shadow }), className)} {...props} />;
}

export { buttonVariants };
