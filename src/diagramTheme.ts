type Read = (name: string) => string;

/** Settings that give a diagram the tokens of theme.css. `read` returns the value of a CSS variable. */
export function diagramTheme(read: Read, fontFamily: string) {
  const [bg, subtle, muted, fg, line] = ["--bg", "--bg-subtle", "--bg-muted", "--fg", "--fg-faint"].map(read);
  return {
    theme: "base" as const,
    themeVariables: {
      background: bg,
      primaryColor: bg,
      primaryTextColor: fg,
      primaryBorderColor: fg,
      secondaryColor: subtle,
      tertiaryColor: muted,
      lineColor: line,
      edgeLabelBackground: bg,
      fontFamily,
      fontSize: "15px",
    },
    flowchart: { wrappingWidth: 220 },
  };
}

/** Adds the three styles of this package to a flowchart. Other kinds of diagrams have no styles for a single box. */
export function withStyles(code: string, read: Read): string {
  if (!/^\s*(?:%%[^\n]*\s+)*(?:flowchart|graph)\b/.test(code)) return code;
  return [
    code.trimEnd(),
    `classDef accent fill:${read("--accent")},stroke:${read("--accent")},color:${read("--bg")},font-weight:bold`,
    `classDef muted fill:${read("--bg-muted")},stroke:${read("--fg-faint")},color:${read("--fg-muted")},stroke-dasharray:4 4`,
    `classDef code fill:${read("--bg-subtle")},font-family:monospace`,
  ].join("\n");
}
