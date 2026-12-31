"use client";

import { useRef } from "react";
import { MinusIcon, PlusIcon } from "./icons";
import { Input, type InputProps } from "./Input";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";

const TEXT = { en: { less: "Decrease", more: "Increase" }, id: { less: "Kurangi", more: "Tambah" } };

export type NumberInputProps = Omit<InputProps, "type">;

/** Number field with a minus and a plus button. `min`, `max` and `step` work as in `<input type="number">`. */
export function NumberInput({ className, disabled, readOnly, ...props }: NumberInputProps) {
  const text = TEXT[useLocale()];
  const ref = useRef<HTMLInputElement>(null);

  function step(up: boolean) {
    const input = ref.current;
    if (!input) return;
    const before = input.value;
    // `step="any"` has no step to take, so it moves by 1.
    if (input.step === "any") input.valueAsNumber = (input.valueAsNumber || 0) + (up ? 1 : -1);
    else if (up) input.stepUp();
    else input.stepDown();
    // Tells React and the form about the change, as typing does.
    if (input.value !== before) input.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const button = "absolute inset-y-0 grid w-10 place-items-center text-fg-muted hover:text-fg disabled:pointer-events-none disabled:opacity-50";
  return (
    <div className={cn("relative", className)}>
      <Input ref={ref} type="number" inputMode="decimal" disabled={disabled} readOnly={readOnly} {...props} className="px-10 text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" />
      <button type="button" aria-label={text.less} disabled={disabled || readOnly} onClick={() => step(false)} className={cn(button, "left-0 rounded-l-lg")}><MinusIcon /></button>
      <button type="button" aria-label={text.more} disabled={disabled || readOnly} onClick={() => step(true)} className={cn(button, "right-0 rounded-r-lg")}><PlusIcon /></button>
    </div>
  );
}
