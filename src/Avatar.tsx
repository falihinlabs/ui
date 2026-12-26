"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { useState, type HTMLAttributes } from "react";
import { cn } from "./lib/cn";

const avatarVariants = cva("relative inline-flex flex-none select-none items-center justify-center overflow-hidden rounded-full bg-brand-600 font-bold text-white", {
  variants: {
    size: { sm: "h-8 w-8 text-xs", md: "h-10 w-10 text-sm", lg: "h-14 w-14 text-lg", xl: "h-20 w-20 text-2xl" },
  },
  defaultVariants: { size: "md" },
});

export type AvatarProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof avatarVariants> & {
    src?: string;
    /** Alternative text of the image. Also used for the initials when `fallback` is empty. */
    alt?: string;
    /** Text shown when the image is missing or fails to load, such as "AL". */
    fallback?: string;
  };

/** First letters of the first two words of `alt`: "Ada Lovelace" becomes "AL". */
const initials = (text = "") =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

export function Avatar({ className, size, src, alt = "", fallback, ...props }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;
  return (
    <span className={cn(avatarVariants({ size }), className)} {...props}>
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <span aria-label={alt || undefined}>{fallback ?? initials(alt)}</span>
      )}
    </span>
  );
}

/** Overlapping avatars. The `bg` ring around each one separates it from the one behind. */
export function AvatarGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex -space-x-2 [&>*]:ring-2 [&>*]:ring-bg", className)} {...props} />;
}
