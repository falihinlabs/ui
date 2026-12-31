"use client";

import { useId, useState, type PointerEvent, type ReactNode } from "react";
import { cn } from "./lib/cn";

export type ChartPoint = { label: string; value: number };
export type ChartSeries = { name: string; data: number[]; color?: string };
export type DonutSegment = { label: string; value: number; color?: string };

/** Series colors, in order. Every one is a theme token, so charts follow light/dark. */
const COLORS = ["var(--color-brand-600)", "var(--color-success)", "var(--color-warning)", "var(--color-danger)", "var(--color-info)", "var(--color-brand-300)"];
const colorOf = (color: string | undefined, i: number): string => color ?? COLORS[i % COLORS.length] ?? "#2563eb";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

type CartesianProps = {
  /** Shorthand for a single series: `[{ label, value }]`. */
  data?: ChartPoint[];
  /** Name of the single series when using `data`. */
  name?: string;
  /** X axis labels, for use with `series`. */
  labels?: string[];
  series?: ChartSeries[];
  /** Height of the plot, in px at the default width. Default 220. */
  height?: number;
  /** Hide the legend (it only shows with more than one series). */
  legend?: boolean;
  className?: string;
};

function normalize({ data, name = "Value", labels, series }: CartesianProps): { labels: string[]; series: ChartSeries[] } {
  if (series) return { labels: labels ?? series[0]?.data.map((_, i) => String(i + 1)) ?? [], series };
  return { labels: (data ?? []).map((d) => d.label), series: [{ name, data: (data ?? []).map((d) => d.value) }] };
}

function niceMax(max: number) {
  if (max <= 0) return 1;
  const exp = 10 ** Math.floor(Math.log10(max));
  const f = max / exp;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * exp;
}

const W = 600;
const PAD = { l: 40, r: 12, t: 12, b: 26 };

function Legend({ series }: { series: ChartSeries[] }) {
  return (
    <div className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-muted">
      {series.map((s, i) => (
        <span key={s.name} className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: colorOf(s.color, i) }} />
          {s.name}
        </span>
      ))}
    </div>
  );
}

/** Grid lines, y labels and x labels. Returns the coordinate helpers through render props. */
function Frame({ labels, max, h, xAt, children }: { labels: string[]; max: number; h: number; xAt: (i: number) => number; children: ReactNode }) {
  const bottom = h - PAD.b;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const step = Math.ceil(labels.length / 6);
  return (
    <>
      {ticks.map((t) => {
        const y = bottom - t * (bottom - PAD.t);
        return (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={y} y2={y} strokeWidth={1} strokeDasharray={t === 0 ? undefined : "4 6"} className={t === 0 ? "stroke-line" : "stroke-line/60"} />
            <text x={PAD.l - 8} y={y + 3.5} textAnchor="end" className="fill-fg-faint text-[10px]">
              {compact.format(t * max)}
            </text>
          </g>
        );
      })}
      {labels.map((label, i) =>
        i % step === 0 ? (
          <text key={i} x={xAt(i)} y={h - 8} textAnchor="middle" className="fill-fg-faint text-[10px]">
            {label}
          </text>
        ) : null,
      )}
      {children}
    </>
  );
}

type Hover = { index: number; visible: boolean; slide: boolean };

/** The hovered point. It is kept after the mouse leaves, so the tooltip fades out where it was. */
function useHover() {
  const [hover, setHover] = useState<Hover | null>(null);
  return {
    hover,
    active: hover?.visible ? hover.index : null,
    // The first time the tooltip appears in place; after that it slides.
    show: (index: number) => setHover((now) => (now?.visible && now.index === index ? now : { index, visible: true, slide: now?.visible ?? false })),
    hide: () => setHover((now) => now && { ...now, visible: false }),
  };
}

const glide = ({ visible, slide }: Hover) => cn("ease-out motion-reduce:transition-none", slide ? "transition-all duration-200" : "transition-opacity duration-150", visible ? "opacity-100" : "opacity-0");

/** Sits above a point at `x` and `y`, in percent. Shifted by its own position, so it never leaves the sides. */
function Tip({ hover, x, y, className, children }: { hover: Hover; x: number; y: number; className?: string; children: ReactNode }) {
  return (
    <div
      aria-hidden
      data-chart-tooltip
      className={cn("pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border border-black/10 bg-bg px-3 py-2 text-xs shadow-lg dark:border-line", glide(hover), className)}
      style={{ left: `${x}%`, top: `${y}%`, transform: `translate(${-x}%, calc(-100% - 12px))` }}
    >
      {children}
    </div>
  );
}

function TipRows({ label, rows }: { label: string; rows: { name: string; value: number; color: string }[] }) {
  return (
    <>
      <p className="mb-1 font-semibold text-fg">{label}</p>
      {rows.map((r) => (
        <p key={r.name} className="flex items-center justify-between gap-4 text-fg-muted">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ background: r.color }} />
            {r.name}
          </span>
          <span className="font-semibold tabular-nums text-fg">{r.value}</span>
        </p>
      ))}
    </>
  );
}

// Smooth path through the points (Catmull-Rom converted to cubic Béziers).
function curve(points: [number, number][], smooth: boolean) {
  if (!smooth || points.length < 3) return points.map(([x, y], i) => `${i ? "L" : "M"}${x},${y}`).join(" ");
  const at = (k: number) => points[Math.min(Math.max(k, 0), points.length - 1)] as [number, number];
  let d = `M${at(0)[0]},${at(0)[1]}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = at(i - 1);
    const p1 = at(i);
    const p2 = at(i + 1);
    const p3 = at(i + 2);
    d += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export type LineChartProps = CartesianProps & {
  /** Fill under the lines. Default true. */
  area?: boolean;
  /** Smooth curves instead of straight segments. Default true. */
  smooth?: boolean;
};

/** One or more lines with a gradient area, y axis, hover crosshair and a tooltip listing every series. */
export function LineChart({ area = true, smooth = true, height = 220, legend = true, className, ...input }: LineChartProps) {
  const id = useId();
  const { hover, active, show, hide } = useHover();
  const { labels, series } = normalize(input);
  const n = labels.length;
  const h = height;
  const bottom = h - PAD.b;
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.data)));
  const xAt = (i: number) => PAD.l + (n <= 1 ? (W - PAD.l - PAD.r) / 2 : (i / (n - 1)) * (W - PAD.l - PAD.r));
  const yAt = (v: number) => bottom - (v / max) * (bottom - PAD.t);
  const dots = n <= 14;

  return (
    <div className={className}>
      {legend && series.length > 1 ? <Legend series={series} /> : null}
      <div className="relative" onMouseLeave={hide}>
        {hover && hover.index < n ? (
          <Tip hover={hover} x={(xAt(hover.index) / W) * 100} y={(yAt(Math.max(0, ...series.map((s) => s.data[hover.index] ?? 0))) / h) * 100}>
            <TipRows label={labels[hover.index] ?? ""} rows={series.map((s, i) => ({ name: s.name, value: s.data[hover.index] ?? 0, color: colorOf(s.color, i) }))} />
          </Tip>
        ) : null}
        <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full overflow-visible" role="img" aria-label={series.map((s) => s.name).join(", ") + " chart"}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={i} id={`${id}-${i}`} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor={colorOf(s.color, i)} stopOpacity={0.28} />
                <stop offset="100%" stopColor={colorOf(s.color, i)} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <Frame labels={labels} max={max} h={h} xAt={xAt}>
            {hover && hover.index < n ? <line x1={0} x2={0} y1={PAD.t} y2={bottom} strokeWidth={1} strokeDasharray="3 4" className={cn("stroke-fg-muted", glide(hover))} style={{ transform: `translateX(${xAt(hover.index)}px)` }} /> : null}
            {series.map((s, i) => {
              const pts = s.data.map((v, j) => [xAt(j), yAt(v)] as [number, number]);
              const d = curve(pts, smooth);
              return (
                <g key={s.name}>
                  {area && pts.length > 1 ? <path d={`${d} L${xAt(n - 1)},${bottom} L${xAt(0)},${bottom} Z`} fill={`url(#${id}-${i})`} className="chart-fade" /> : null}
                  <path d={d} pathLength={1} fill="none" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" stroke={colorOf(s.color, i)} className="chart-draw" />
                  {pts.map(([x, y], j) =>
                    dots || active === j ? <circle key={j} cx={x} cy={y} r={active === j ? 5.5 : 4} strokeWidth={2.5} stroke={colorOf(s.color, i)} className="fill-bg chart-fade transition-[r] duration-200" /> : null,
                  )}
                </g>
              );
            })}
            {labels.map((_, i) => (
              <rect key={i} x={xAt(i) - (W - PAD.l - PAD.r) / n / 2} y={0} width={(W - PAD.l - PAD.r) / n} height={h} fill="transparent" onMouseEnter={() => show(i)} />
            ))}
          </Frame>
        </svg>
      </div>
    </div>
  );
}

export type BarChartProps = CartesianProps & {
  /** Stack the series in one bar instead of side by side. */
  stacked?: boolean;
};

/** Grouped or stacked bars with a y axis, hover highlight and the same tooltip as LineChart. */
export function BarChart({ stacked = false, height = 220, legend = true, className, ...input }: BarChartProps) {
  const { hover, active, show, hide } = useHover();
  const { labels, series } = normalize(input);
  const n = labels.length;
  const h = height;
  const bottom = h - PAD.b;
  const totals = labels.map((_, i) => series.map((s) => s.data[i] ?? 0));
  const max = niceMax(Math.max(0, ...totals.map((t) => (stacked ? t.reduce((a, b) => a + b, 0) : Math.max(...t)))));
  const band = (W - PAD.l - PAD.r) / n;
  const xAt = (i: number) => PAD.l + band * i + band / 2;
  const unit = (v: number) => (v / max) * (bottom - PAD.t);
  const barW = Math.min(36, (band * 0.7) / (stacked ? 1 : series.length));

  return (
    <div className={className}>
      {legend && series.length > 1 ? <Legend series={series} /> : null}
      <div className="relative" onMouseLeave={hide}>
        {hover && hover.index < n ? (
          <Tip hover={hover} x={(xAt(hover.index) / W) * 100} y={((bottom - unit(stacked ? totals[hover.index]!.reduce((a, b) => a + b, 0) : Math.max(...totals[hover.index]!))) / h) * 100}>
            <TipRows label={labels[hover.index] ?? ""} rows={series.map((s, i) => ({ name: s.name, value: s.data[hover.index] ?? 0, color: colorOf(s.color, i) }))} />
          </Tip>
        ) : null}
        <svg viewBox={`0 0 ${W} ${h}`} className="h-auto w-full overflow-visible" role="img" aria-label={series.map((s) => s.name).join(", ") + " chart"}>
          <Frame labels={labels} max={max} h={h} xAt={xAt}>
            {labels.map((_, i) => {
              let offset = 0;
              return (
                <g key={i} onMouseEnter={() => show(i)}>
                  <rect x={PAD.l + band * i} y={PAD.t} width={band} height={bottom - PAD.t} className={cn("transition-opacity", active === i ? "fill-fg/[0.06]" : "fill-transparent")} />
                  {series.map((s, j) => {
                    const v = s.data[i] ?? 0;
                    const bh = Math.max(v > 0 ? 3 : 0, unit(v));
                    const x = stacked ? xAt(i) - barW / 2 : xAt(i) - (barW * series.length) / 2 + barW * j;
                    const y = stacked ? bottom - offset - bh : bottom - bh;
                    offset += stacked ? bh : 0;
                    return (
                      <rect
                        key={s.name}
                        x={x + 1}
                        y={y}
                        width={Math.max(1, barW - 2)}
                        height={bh}
                        rx={4}
                        fill={colorOf(s.color, j)}
                        opacity={hover === null || active === i ? 1 : 0.45}
                        className="chart-grow transition-opacity"
                        style={{ animationDelay: `${i * 30}ms` }}
                      />
                    );
                  })}
                </g>
              );
            })}
          </Frame>
        </svg>
      </div>
    </div>
  );
}

export type DonutChartProps = {
  data: DonutSegment[];
  /** Small text above the total in the middle. Default "Total". */
  centerLabel?: string;
  className?: string;
};

/** Donut with the total in the middle (hover a segment to see that one) and a legend with percentages. */
export function DonutChart({ data, centerLabel = "Total", className }: DonutChartProps) {
  const [hover, setHover] = useState<number | null>(null);
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  let acc = 0;
  const active = hover === null ? null : data[hover];
  return (
    <div className={cn("flex flex-wrap items-center gap-6", className)}>
      <div className="relative h-40 w-40 flex-none" onMouseLeave={() => setHover(null)}>
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" role="img" aria-label="Donut chart">
          <circle cx="50" cy="50" r="38" fill="none" strokeWidth="14" className="stroke-bg-muted" />
          {data.map((d, i) => {
            const pct = (d.value / total) * 100;
            const start = acc;
            acc += pct;
            return (
              <circle
                key={d.label}
                cx="50"
                cy="50"
                r="38"
                fill="none"
                pathLength={100}
                strokeWidth={hover === i ? 17 : 14}
                stroke={colorOf(d.color, i)}
                strokeDasharray={`${Math.max(0, pct - 0.8)} ${100 - Math.max(0, pct - 0.8)}`}
                strokeDashoffset={-start}
                opacity={hover === null || hover === i ? 1 : 0.4}
                className="chart-sweep cursor-pointer transition-all"
                onMouseEnter={() => setHover(i)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
          <p className="text-[11px] text-fg-muted">{active ? active.label : centerLabel}</p>
          <p className="text-xl font-bold tabular-nums text-fg">{compact.format(active ? active.value : total)}</p>
        </div>
      </div>
      <ul className="grid gap-1.5 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2 text-fg-muted" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: colorOf(d.color, i) }} />
            <span className="text-fg">{d.label}</span>
            <span className="tabular-nums">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Tiny line with no axes, for tables and stat cards. Hover shows the value, with its label when `labels` is given. */
export function Sparkline({ values, labels, color, className }: { values: number[]; labels?: string[]; color?: string; className?: string }) {
  const id = useId();
  const { hover, show, hide } = useHover();
  const max = Math.max(1, ...values);
  const min = Math.min(0, ...values);
  const w = 100;
  const h = 28;
  const pts = values.map((v, i) => [values.length <= 1 ? w / 2 : (i / (values.length - 1)) * w, h - 2 - ((v - min) / (max - min || 1)) * (h - 4)] as [number, number]);
  const d = curve(pts, true);
  const c = color ?? COLORS[0];
  const point = hover ? pts[hover.index] : undefined;

  function onPointer(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.round(((event.clientX - box.left) / box.width) * (values.length - 1));
    if (values.length > 0) show(Math.min(values.length - 1, Math.max(0, index)));
  }

  return (
    <div className={cn("relative h-7 w-24", className)} onPointerMove={onPointer} onPointerDown={onPointer} onPointerLeave={hide}>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className="h-full w-full" role="img" aria-label="Trend">
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={c} stopOpacity={0.3} />
            <stop offset="100%" stopColor={c} stopOpacity={0} />
          </linearGradient>
        </defs>
        {pts.length > 1 ? <path d={`${d} L${w},${h} L0,${h} Z`} fill={`url(#${id})`} className="chart-fade" /> : null}
        <path d={d} pathLength={1} fill="none" stroke={c} strokeWidth={2} strokeLinecap="round" vectorEffect="non-scaling-stroke" className="chart-draw" />
      </svg>
      {hover && point ? (
        <>
          <span aria-hidden className={cn("pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-bg", glide(hover))} style={{ left: `${point[0]}%`, top: `${(point[1] / h) * 100}%`, background: c }} />
          <Tip hover={hover} x={point[0]} y={(point[1] / h) * 100} className="px-2 py-1">
            {labels?.[hover.index] ? <span className="mr-2 text-fg-muted">{labels[hover.index]}</span> : null}
            <span className="font-semibold tabular-nums text-fg">{values[hover.index]}</span>
          </Tip>
        </>
      ) : null}
    </div>
  );
}
