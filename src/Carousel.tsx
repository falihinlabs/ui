"use client";

import { useCallback, useEffect, useRef, useState, type HTMLAttributes } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";

type CarouselProps = HTMLAttributes<HTMLDivElement> & {
  /** Vertical needs a height from `className` (such as `h-64`) and items with `basis-full` or a fraction. */
  orientation?: "horizontal" | "vertical";
  /** The button at one end jumps to the other end. Not a seamless loop: no items are cloned. */
  loop?: boolean;
  /** Moves on every given number of milliseconds. Stops while the pointer or the focus is inside. */
  autoplay?: number;
  /** Indicator dots at the bottom (or on the right when vertical). */
  dots?: boolean;
};

const TEXT = {
  en: { previous: "Previous", next: "Next", goTo: (n: number) => `Go to item ${n}` },
  id: { previous: "Sebelumnya", next: "Berikutnya", goTo: (n: number) => `Ke item ${n}` },
};

export function Carousel({ className, children, orientation = "horizontal", loop = false, autoplay, dots = false, ...props }: CarouselProps) {
  const text = TEXT[useLocale()];
  const vertical = orientation === "vertical";
  const track = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const [edges, setEdges] = useState({ start: true, end: true });
  const [active, setActive] = useState(0);
  const [count, setCount] = useState(0);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const pos = vertical ? el.scrollTop : el.scrollLeft;
    const view = vertical ? el.clientHeight : el.clientWidth;
    const size = vertical ? el.scrollHeight : el.scrollWidth;
    setEdges({ start: pos <= 1, end: pos + view >= size - 1 });
    setCount(el.children.length);
    // The item whose edge is closest to the scroll position.
    let nearest = 0;
    let best = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const node = child as HTMLElement;
      const gap = Math.abs((vertical ? node.offsetTop : node.offsetLeft) - (vertical ? el.offsetTop : el.offsetLeft) - pos);
      if (gap < best) {
        best = gap;
        nearest = i;
      }
    });
    setActive(nearest);
  }, [vertical]);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update, children]);

  function scrollTo(position: number) {
    track.current?.scrollTo(vertical ? { top: position, behavior: "smooth" } : { left: position, behavior: "smooth" });
  }

  const scroll = useCallback(
    (direction: 1 | -1) => {
      const el = track.current;
      if (!el) return;
      const view = vertical ? el.clientHeight : el.clientWidth;
      const atEnd = direction === 1 && edges.end;
      const atStart = direction === -1 && edges.start;
      if (loop && (atEnd || atStart)) {
        scrollTo(atEnd ? 0 : (vertical ? el.scrollHeight : el.scrollWidth));
        return;
      }
      el.scrollBy(vertical ? { top: direction * view * 0.9, behavior: "smooth" } : { left: direction * view * 0.9, behavior: "smooth" });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [vertical, loop, edges],
  );

  useEffect(() => {
    if (!autoplay) return;
    const timer = setInterval(() => {
      if (!paused.current) scroll(1);
    }, autoplay);
    return () => clearInterval(timer);
  }, [autoplay, scroll]);

  function goTo(index: number) {
    const node = track.current?.children[index] as HTMLElement | undefined;
    const el = track.current;
    if (node && el) scrollTo((vertical ? node.offsetTop - el.offsetTop : node.offsetLeft - el.offsetLeft));
  }

  const arrow =
    "absolute z-10 flex h-9 w-9 items-center justify-center rounded-full border border-black/10 bg-bg text-lg text-fg shadow-md transition-opacity hover:bg-bg-muted disabled:pointer-events-none disabled:opacity-0 dark:border-line";
  const prevDisabled = !loop && edges.start;
  const nextDisabled = !loop && edges.end;

  return (
    <div
      className={cn("relative", className)}
      role="region"
      aria-roledescription="carousel"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
      {...props}
    >
      <div
        ref={track}
        onScroll={update}
        className={cn(
          "flex snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
          vertical ? "h-full snap-y flex-col gap-4 overflow-y-auto" : "snap-x gap-4 overflow-x-auto",
        )}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label={text.previous}
        disabled={prevDisabled}
        onClick={() => scroll(-1)}
        className={cn(arrow, vertical ? "left-1/2 top-2 -translate-x-1/2" : "left-2 top-1/2 -translate-y-1/2")}
      >
        <ChevronLeftIcon className={vertical ? "rotate-90" : ""} />
      </button>
      <button
        type="button"
        aria-label={text.next}
        disabled={nextDisabled}
        onClick={() => scroll(1)}
        className={cn(arrow, vertical ? "bottom-2 left-1/2 -translate-x-1/2" : "right-2 top-1/2 -translate-y-1/2")}
      >
        <ChevronRightIcon className={vertical ? "rotate-90" : ""} />
      </button>
      {dots && count > 1 ? (
        <div className={cn("absolute flex gap-1.5", vertical ? "right-2 top-1/2 -translate-y-1/2 flex-col" : "bottom-3 left-1/2 -translate-x-1/2")}>
          {Array.from({ length: count }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={text.goTo(i + 1)}
              aria-current={i === active}
              onClick={() => goTo(i)}
              className={cn("h-2 w-2 rounded-full bg-fg/30 transition-all", i === active && (vertical ? "h-5 bg-fg" : "w-5 bg-fg"))}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function CarouselItem({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div role="group" aria-roledescription="slide" className={cn("min-w-0 shrink-0 basis-full snap-start", className)} {...props} />;
}
