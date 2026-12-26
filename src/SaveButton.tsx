"use client";

import { useEffect, useRef, useState } from "react";
import { Button, type ButtonProps } from "./Button";

const edited = (field: Element) => (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) && field.type !== "hidden" && field.value !== field.defaultValue;

export type SaveButtonProps = Omit<ButtonProps, "type" | "disabled"> & {
  pending: boolean;
  /** Changes outside plain inputs: combobox, switch, text editor. */
  changed?: boolean;
  /** Extra condition on top of the native input validation. */
  valid?: boolean;
};

/** Submit button that stays disabled until every field of its form is valid and something has changed. */
export function SaveButton({ pending, changed = false, valid = true, ...props }: SaveButtonProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const picked = useRef(false);
  const [ready, setReady] = useState(false);

  // No dependency list: fields changed through state or refreshed from the server are checked too.
  useEffect(() => {
    const form = ref.current?.closest("form");
    if (!form) return;
    const check = () => setReady(valid && form.matches(":valid") && (changed || picked.current || Array.from(form.elements).some(edited)));
    const onChange = (event: Event) => {
      if (event.target instanceof HTMLSelectElement) picked.current = true;
      check();
    };
    check();
    form.addEventListener("input", check);
    form.addEventListener("change", onChange);
    return () => {
      form.removeEventListener("input", check);
      form.removeEventListener("change", onChange);
    };
  });

  return (
    <span ref={ref} className="contents">
      <Button {...props} type="submit" disabled={pending || !ready} />
    </span>
  );
}
