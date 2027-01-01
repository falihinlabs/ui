"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Alert } from "./Alert";
import { Skeleton } from "./Skeleton";
import { useLocale } from "./locale";
import { cn } from "./lib/cn";
import { diagramTheme, withStyles } from "./diagramTheme";

const TEXT = { en: "The diagram could not be drawn.", id: "Diagram tidak bisa digambar." };

export type DiagramProps = {
  /** Text in the Mermaid language. */
  code: string;
  /** What the diagram shows, for people who cannot see it. */
  label: string;
  /** Gets the finished picture, for example to save it as a file. */
  onDraw?: (svg: string) => void;
  className?: string;
};

/**
 * Draws a diagram from text in the colors of the theme, and again when dark mode changes.
 * Mermaid (MIT) reads the text and places the boxes. It is loaded only when a diagram is on the page.
 * A box of a flowchart can have one of three styles: `:::accent`, `:::muted` and `:::code`.
 */
export function Diagram({ code, label, onDraw, className }: DiagramProps) {
  const locale = useLocale();
  const id = `diagram-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const box = useRef<HTMLDivElement>(null);
  const report = useRef(onDraw);
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    report.current = onDraw;
  });

  useEffect(() => {
    let current = 0;
    async function draw() {
      const turn = ++current;
      try {
        const { render } = await import("mermaid");
        if (turn !== current || !box.current) return;
        const styles = getComputedStyle(box.current);
        // Strict also when the page that uses this has another default: links and HTML in the text do nothing.
        const read = (name: string) => styles.getPropertyValue(name).trim();
        const result = await render(id, withStyles(code, read), { config: { ...diagramTheme(read, styles.fontFamily), securityLevel: "strict" } });
        if (turn !== current) return;
        setSvg(result.svg);
        setError("");
        report.current?.(result.svg);
      } catch (cause) {
        // The last picture stays while somebody is typing.
        if (turn === current) setError((cause as { shortMessage?: string }).shortMessage ?? TEXT[locale]);
      }
    }
    void draw();
    const observer = new MutationObserver(() => void draw());
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
    return () => {
      current = -1;
      observer.disconnect();
    };
  }, [code, id, locale]);

  return (
    <div ref={box} className={cn("w-full min-w-0 font-sans text-fg", className)}>
      {error ? <Alert variant="danger" className="mb-4">{error}</Alert> : null}
      {svg ? <div role="img" aria-label={label} className="overflow-x-auto [&>svg]:mx-auto [&>svg]:h-auto [&>svg]:max-w-full" dangerouslySetInnerHTML={{ __html: svg }} /> : error ? null : <Skeleton className="h-64 w-full" />}
    </div>
  );
}
