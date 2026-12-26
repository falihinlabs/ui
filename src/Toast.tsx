"use client";

import { createPortal } from "react-dom";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "./lib/cn";
import { CLOSE_TEXT, useLocale } from "./locale";
import { CheckCircleIcon, CloseIcon, DangerIcon, InfoIcon, WarningIcon } from "./icons";

export type ToastTone = "neutral" | "success" | "warning" | "danger" | "info";
export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
export type ToastInput = {
  title: string;
  description?: string;
  tone?: ToastTone;
  /** Default: icon of the tone (none for neutral). `false` hides it, a node replaces it. */
  icon?: ReactNode | false;
  /** Default: the provider's `position`. */
  position?: ToastPosition;
  /** In ms; 0 keeps it open. Default 4000. */
  duration?: number;
};
type Item = ToastInput & { id: number; closing: boolean };

const ToastContext = createContext<((toast: ToastInput) => void) | null>(null);

const tones: Record<ToastTone, string> = {
  neutral: "border-black/10 dark:border-line",
  success: "border-success/40 bg-[color-mix(in_oklab,var(--color-success)_10%,var(--color-bg))]",
  warning: "border-warning/40 bg-[color-mix(in_oklab,var(--color-warning)_10%,var(--color-bg))]",
  danger: "border-danger/40 bg-[color-mix(in_oklab,var(--color-danger)_10%,var(--color-bg))]",
  info: "border-info/40 bg-[color-mix(in_oklab,var(--color-info)_10%,var(--color-bg))]",
};

const toneIcons: Record<ToastTone, ReactNode> = {
  neutral: null,
  success: <CheckCircleIcon className="text-success" />,
  warning: <WarningIcon className="text-warning" />,
  danger: <DangerIcon className="text-danger" />,
  info: <InfoIcon className="text-info" />,
};

const positions: Record<ToastPosition, string> = {
  "top-left": "top-4 left-4 items-start",
  "top-center": "top-4 left-1/2 -translate-x-1/2 items-center",
  "top-right": "top-4 right-4 items-end",
  "bottom-left": "bottom-4 left-4 items-start",
  "bottom-center": "bottom-4 left-1/2 -translate-x-1/2 items-center",
  "bottom-right": "bottom-4 right-4 items-end",
};

// The exit duration must match `toast-out` in theme.css.
const EXIT_MS = 150;

/** Add it once at the root of the app. */
export function ToastProvider({ children, position = "bottom-right" }: { children: ReactNode; position?: ToastPosition }) {
  const locale = useLocale();
  const [items, setItems] = useState<Item[]>([]);
  const used = Object.keys(positions).filter((p) => items.some((t) => (t.position ?? position) === p)) as ToastPosition[];
  const next = useRef(0);

  const remove = useCallback((id: number) => {
    setItems((list) => list.map((t) => (t.id === id ? { ...t, closing: true } : t)));
    setTimeout(() => setItems((list) => list.filter((t) => t.id !== id)), EXIT_MS);
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = next.current++;
      setItems((list) => [...list, { ...input, id, closing: false }]);
      const duration = input.duration ?? 4000;
      if (duration > 0) setTimeout(() => remove(id), duration);
    },
    [remove],
  );

  const value = useMemo(() => toast, [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Portal to body: a transformed or overflow-clipped ancestor would otherwise trap `fixed` and hide it under sticky bars. */}
      {typeof document === "undefined" ? null : createPortal(used.map((pos) => (
        <div key={pos} className={cn("pointer-events-none fixed z-[5000] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2", positions[pos])} aria-live="polite">
          {items
            .filter((t) => (t.position ?? position) === pos)
            .map((t) => {
              const icon = t.icon === undefined ? toneIcons[t.tone ?? "neutral"] : t.icon;
              return (
                <div
                  key={t.id}
                  role="status"
                  data-state={t.closing ? "closed" : "open"}
                  data-side={pos.startsWith("top") ? "top" : "bottom"}
                  className={cn("toast-item pointer-events-auto flex w-full items-start gap-3 rounded-xl border bg-bg p-3.5 text-sm shadow-lg", tones[t.tone ?? "neutral"])}
                >
                  {icon ? <span className="mt-0.5 flex-none text-base">{icon}</span> : null}
                  <div className="grid flex-1 gap-0.5">
                    <p className="font-semibold text-fg">{t.title}</p>
                    {t.description ? <p className="text-fg-muted">{t.description}</p> : null}
                  </div>
                  <button type="button" onClick={() => remove(t.id)} aria-label={CLOSE_TEXT[locale]} className="-mr-1 grid h-6 w-6 flex-none place-items-center rounded-md text-fg-faint hover:bg-bg-muted hover:text-fg">
                    <CloseIcon className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
        </div>
      )), document.body)}
    </ToastContext.Provider>
  );
}

/** `const toast = useToast(); toast({ title: "Saved" })`. */
export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error("useToast harus dipakai di dalam <ToastProvider>.");
  return toast;
}
