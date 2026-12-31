"use client";

import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "./icons";
import { Input, type InputProps } from "./Input";
import { cn } from "./lib/cn";
import { useLocale } from "./locale";

const TEXT = { en: { show: "Show password", hide: "Hide password" }, id: { show: "Tampilkan password", hide: "Sembunyikan password" } };

/** Password field with an eye button that reveals the text. */
export function PasswordInput({ className, ...props }: Omit<InputProps, "type">) {
  const text = TEXT[useLocale()];
  const [shown, setShown] = useState(false);
  return (
    <div className="relative min-w-0 flex-1">
      {/* Edge has its own eye button; hidden so there is only one. */}
      <Input {...props} data-password type={shown ? "text" : "password"} className={cn("h-11 pr-12 [&::-ms-reveal]:hidden", className)} />
      {/* 11px = the 10px padding plus 1px border of Select and Combobox, so the eye lines up with their chevrons. */}
      <button type="button" onClick={() => setShown((value) => !value)} aria-label={shown ? text.hide : text.show} className="absolute inset-y-0 right-0 flex w-12 items-center justify-end rounded-lg pr-[11px] text-lg text-fg-muted hover:text-fg">
        {shown ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}
