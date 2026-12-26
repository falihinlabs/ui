export type CodeLanguage = {
  /** Badge text. */
  name: string;
  /** Badge color, as in the `tone` of Badge. */
  tone: "neutral" | "brand" | "success" | "warning" | "danger" | "info";
};

/** Keys are the language ids of the highlighter (shiki). */
export const codeLanguages: Record<string, CodeLanguage> = {
  typescript: { name: "TypeScript", tone: "brand" },
  tsx: { name: "TSX", tone: "info" },
  javascript: { name: "JavaScript", tone: "warning" },
  jsx: { name: "JSX", tone: "warning" },
  html: { name: "HTML", tone: "danger" },
  css: { name: "CSS", tone: "brand" },
  scss: { name: "SCSS", tone: "danger" },
  vue: { name: "Vue", tone: "success" },
  svelte: { name: "Svelte", tone: "danger" },
  json: { name: "JSON", tone: "warning" },
  yaml: { name: "YAML", tone: "danger" },
  toml: { name: "TOML", tone: "neutral" },
  dotenv: { name: ".env", tone: "success" },
  xml: { name: "XML", tone: "neutral" },
  markdown: { name: "Markdown", tone: "neutral" },
  mdx: { name: "MDX", tone: "warning" },
  text: { name: "Teks", tone: "neutral" },
  bash: { name: "Bash", tone: "success" },
  powershell: { name: "PowerShell", tone: "info" },
  rust: { name: "Rust", tone: "danger" },
  python: { name: "Python", tone: "info" },
  php: { name: "PHP", tone: "brand" },
  go: { name: "Go", tone: "info" },
  sql: { name: "SQL", tone: "warning" },
  java: { name: "Java", tone: "danger" },
};

/** Maps file extensions (lowercase, no dot) and common `lang` aliases to language ids. */
export const extensionLanguage: Record<string, string> = {
  ts: "typescript", tsx: "tsx", js: "javascript", mjs: "javascript", cjs: "javascript", jsx: "jsx",
  html: "html", css: "css", scss: "scss", vue: "vue", svelte: "svelte",
  json: "json", yaml: "yaml", yml: "yaml", toml: "toml", env: "dotenv", xml: "xml",
  md: "markdown", mdx: "mdx", txt: "text",
  sh: "bash", shell: "bash", bash: "bash", ps1: "powershell",
  rs: "rust", py: "python", php: "php", go: "go", sql: "sql", java: "java",
};

/** Extension of a file name ("a/b.test.TS" gives "ts"); undefined without a dot. */
export function extensionOf(file?: string): string | undefined {
  if (!file?.includes(".")) return undefined;
  return file.split(".").pop()?.toLowerCase();
}

/** Language id from `lang` (id or alias) first, then from the extension of `file`. Undefined when unknown. */
export function languageOf(file?: string, lang?: string): string | undefined {
  const key = lang?.toLowerCase();
  if (key && key in codeLanguages) return key;
  if (key && key in extensionLanguage) return extensionLanguage[key];
  const ext = extensionOf(file);
  return ext ? extensionLanguage[ext] : undefined;
}
