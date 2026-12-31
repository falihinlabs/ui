"use client";

import { useMemo, useState, type ReactNode } from "react";
import { badgeVariants } from "./Badge";
import { codeLanguages, extensionOf, languageOf } from "./codeLanguages";
import { highlightCode, type CodePart } from "./highlight";
import { CheckIcon, CloseIcon, CopyIcon } from "./icons";
import { useLocale } from "./locale";
import { Tooltip, TooltipProvider } from "./Tooltip";
import { cn } from "./lib/cn";

const TEXT = {
  en: { copy: "Copy", done: "Copied", failed: "Copy failed" },
  id: { copy: "Salin", done: "Tersalin", failed: "Gagal menyalin" },
};

const COLORS: Record<CodePart, string> = {
  comment: "text-(--code-comment)",
  string: "text-(--code-string)",
  name: "text-(--code-name)",
  key: "text-(--code-key)",
  keyword: "text-(--code-keyword)",
  number: "text-(--code-number)",
};

const icon = "col-start-1 row-start-1 text-base transition-all duration-200";

/**
 * Code block with a header (language badge and file name) and a copy button.
 * `lang`: language id or alias ("bash", "sh", "yml"); without it, the extension of `file` decides.
 * `children`: highlighted content; without it, `code` gets the colors of its language. Highlighted content is shown as it is, so never build it from HTML of a user.
 */
export function Code({ code, file, lang, children, className }: { code: string; file?: string; lang?: string; children?: ReactNode; className?: string }) {
  const text = TEXT[useLocale()];
  const [state, setState] = useState<"copy" | "done" | "failed">("copy");
  const [hover, setHover] = useState(false);
  const language = codeLanguages[languageOf(file, lang) ?? ""];
  const badge = language?.name ?? extensionOf(file);
  const id = languageOf(file, lang);
  const tokens = useMemo(() => (children ? [] : highlightCode(code, id)), [children, code, id]);

  async function copy() {
    // The clipboard is missing on pages without HTTPS, and the browser can refuse it.
    try {
      await navigator.clipboard.writeText(code);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("copy"), 1500);
  }

  return (
    <div className={cn("overflow-hidden rounded-xl border border-line", className)}>
      <div className="flex items-center justify-between border-b border-line bg-bg-subtle py-1 pl-4 pr-2">
        <span className="flex items-center gap-2 font-mono text-xs text-fg-muted">
          {badge ? <span className={cn(badgeVariants({ tone: language?.tone }), "rounded px-1.5 py-0.5 text-[10px] font-bold uppercase")}>{badge}</span> : null}
          {file}
        </span>
        <TooltipProvider>
          <Tooltip content={text[state]} open={hover || state !== "copy"} onOpenChange={setHover}>
            <button
              type="button"
              onClick={copy}
              aria-label={text[state]}
              className="grid h-8 w-8 place-items-center rounded-md text-fg-muted hover:bg-bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-500"
            >
              <CopyIcon className={cn(icon, state === "copy" ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
              <CheckIcon className={cn(icon, "text-success", state === "done" ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
              <CloseIcon className={cn(icon, "text-danger", state === "failed" ? "scale-100 opacity-100" : "scale-50 opacity-0")} />
            </button>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div className="overflow-x-auto bg-bg-subtle text-sm">{children ?? <pre tabIndex={0} className="overflow-x-auto p-4 leading-relaxed focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-500"><code>{tokens.map(({ text, part }, index) => (part ? <span key={index} className={COLORS[part]}>{text}</span> : text))}</code></pre>}</div>
    </div>
  );
}
