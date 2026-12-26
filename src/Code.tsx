"use client";

import { useState, type ReactNode } from "react";
import { badgeVariants } from "./Badge";
import { codeLanguages, extensionOf, languageOf } from "./codeLanguages";
import { CheckIcon, CopyIcon } from "./icons";
import { Tooltip, TooltipProvider } from "./Tooltip";
import { cn } from "./lib/cn";

const icon = "col-start-1 row-start-1 text-base transition-all duration-200";

/**
 * Code block with a header (language badge and file name) and a copy button.
 * `lang`: language id or alias ("bash", "sh", "yml"); without it, the extension of `file` decides.
 * `children`: highlighted content; without it, `code` is shown as plain text.
 */
export function Code({ code, file, lang, children, className }: { code: string; file?: string; lang?: string; children?: ReactNode; className?: string }) {
  const [done, setDone] = useState(false);
  const [hover, setHover] = useState(false);
  const language = codeLanguages[languageOf(file, lang) ?? ""];
  const badge = language?.name ?? extensionOf(file);

  async function copy() {
    await navigator.clipboard.writeText(code);
    setDone(true);
    setTimeout(() => setDone(false), 1500);
  }

  return (
    <div className={cn("overflow-hidden rounded-xl border border-line", className)}>
      <div className="flex items-center justify-between border-b border-line bg-bg-subtle py-1 pl-4 pr-2">
        <span className="flex items-center gap-2 font-mono text-xs text-fg-muted">
          {badge ? <span className={cn(badgeVariants({ tone: language?.tone }), "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase")}>{badge}</span> : null}
          {file}
        </span>
        <TooltipProvider>
          <Tooltip content={done ? "Copied!" : "Copy"} open={hover || done} onOpenChange={setHover}>
            <button
              type="button"
              onClick={copy}
              aria-label={done ? "Copied" : "Copy code"}
              className="grid h-7 w-7 place-items-center rounded-md text-fg-muted hover:bg-bg-muted hover:text-fg"
            >
              <CopyIcon className={cn(icon, done ? "scale-50 opacity-0" : "scale-100 opacity-100")} />
              <CheckIcon className={cn(icon, "text-success", done ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
            </button>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div className="overflow-x-auto bg-bg-subtle text-sm">{children ?? <pre className="p-4"><code>{code}</code></pre>}</div>
    </div>
  );
}
