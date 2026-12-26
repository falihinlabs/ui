"use client";

import { useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { cn } from "./lib/cn";
import { smoothPath } from "./smoothPath";

/** `height`: 0 (bottom) to 1 (top). `text`: the tooltip as plain text for screen readers. `dot`: classes of an extra dot on the point. */
export type TrendPoint = { key: string; height: number; text: string; tooltip: ReactNode; dot?: string };

type Active = { index: number; width: number; height: number; visible: boolean; slide: boolean };

/** Curved line for values over time. The marker and tooltip glide between points (hover, touch or arrow keys). */
export function TrendChart({ label, points, ticks = [], className }: { label: string; points: TrendPoint[]; ticks?: number[]; className?: string }) {
  const [active, setActive] = useState<Active | null>(null);
  const last = points.length - 1;
  const x = (index: number) => (last === 0 ? 0.5 : index / last);
  const line = smoothPath(points.map((point, index) => [x(index) * 100, (1 - point.height) * 100]));

  function show(element: HTMLElement, index: number) {
    const { width, height } = element.getBoundingClientRect();
    // The first time it appears in place; after that it slides.
    setActive((now) => ({ index, width, height, visible: true, slide: now?.visible ?? false }));
  }
  const hide = () => setActive((now) => now && { ...now, visible: false });

  function onPointer(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.round(((event.clientX - box.left) / box.width) * last);
    const next = Math.min(last, Math.max(0, index));
    if (!active?.visible || active.index !== next) show(event.currentTarget, next);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const now = active?.index ?? last;
    const next = { ArrowLeft: now - 1, ArrowRight: now + 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    show(event.currentTarget, Math.min(last, Math.max(0, next)));
  }

  const point = active ? points[Math.min(active.index, last)] : undefined;
  const at = active && point ? { x: x(Math.min(active.index, last)), y: 1 - point.height } : null;
  const move = cn("absolute left-0 top-0 transition-[transform,opacity] ease-out motion-reduce:transition-none", active?.slide ? "duration-300" : "[transition-property:opacity] duration-150", active?.visible ? "opacity-100" : "opacity-0");

  return (
    <div className={cn("relative px-2", ticks.length > 0 && "pl-10", className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={points.length}
        aria-valuenow={(active?.index ?? last) + 1}
        aria-valuetext={(point ?? points[last])?.text}
        onPointerMove={onPointer}
        onPointerDown={onPointer}
        onPointerLeave={hide}
        onFocus={(event) => event.currentTarget.matches(":focus-visible") && show(event.currentTarget, active?.index ?? last)}
        onBlur={hide}
        onKeyDown={onKeyDown}
        className="relative h-full touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        {ticks.map((tick) => (
          <div key={tick} aria-hidden className={cn("absolute inset-x-0 border-t border-line", tick > 0 && "border-dashed")} style={{ top: `${(1 - tick) * 100}%` }}>
            <span className="absolute right-full top-0 -translate-y-1/2 pr-2 text-xs tabular-nums text-fg-muted">{tick * 100}%</span>
          </div>
        ))}
        <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <path d={`${line}L${x(last) * 100},100L${x(0) * 100},100Z`} className="fill-brand-600/10 dark:fill-brand-300/15" />
          <path d={line} fill="none" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-brand-600 dark:stroke-brand-300" />
        </svg>
        {points.map((item, index) =>
          item.dot ? <span key={item.key} aria-hidden className={cn("absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg", item.dot)} style={{ left: `${x(index) * 100}%`, top: `${(1 - item.height) * 100}%` }} /> : null,
        )}
        {active && at && point ? (
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <span className={cn(move, "h-full w-px bg-brand-600/30 dark:bg-white/30")} style={{ transform: `translateX(${at.x * active.width}px)` }} />
            <span className={cn(move, "-ml-2 -mt-2 h-4 w-4 rounded-full border-[3px] border-bg bg-brand-600 shadow-md dark:bg-brand-300")} style={{ transform: `translate(${at.x * active.width}px, ${at.y * active.height}px)` }} />
            {/* Shifted by its own position so it never leaves the edge of the chart. */}
            <span
              data-chart-tooltip
              className={cn(move, "z-10 whitespace-nowrap rounded-lg bg-brand-600 px-3 py-2 text-xs text-white shadow-lg dark:bg-white dark:text-brand-600")}
              style={{ transform: `translate(${at.x * active.width}px, ${at.y * active.height - 14}px) translate(${-at.x * 100}%, -100%)` }}
            >
              {point.tooltip}
            </span>
          </div>
        ) : null}
      </div>
    </div>
  );
}
