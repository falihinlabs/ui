import type { InputHTMLAttributes, Ref } from "react";
import { cn } from "./lib/cn";

export type InputProps = InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean; ref?: Ref<HTMLInputElement> };

export function Input({ className, invalid, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      aria-invalid={invalid || undefined}
      className={cn(
        "h-10 w-full rounded-lg border border-black/10 bg-bg px-3 text-sm text-fg placeholder:text-fg-faint transition-colors",
        "focus-visible:border-brand-500 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-brand-500/30",
        "disabled:cursor-not-allowed disabled:bg-bg-muted disabled:opacity-60 dark:border-line",
        invalid && "border-danger focus-visible:border-danger focus-visible:outline-danger/30",
        className,
      )}
      {...props}
    />
  );
}
