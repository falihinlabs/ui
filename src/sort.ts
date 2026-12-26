export type SortMode = "progress" | "az" | "za";

const alpha = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "base" });

/** Highest progress first; equal progress (including 0) is sorted alphabetically. */
export function sortItems<T>(items: readonly T[], mode: SortMode, label: (item: T) => string, progress: (item: T) => number): T[] {
  const copy = [...items];
  if (mode === "az") return copy.sort((a, b) => alpha(label(a), label(b)));
  if (mode === "za") return copy.sort((a, b) => alpha(label(b), label(a)));
  return copy.sort((a, b) => progress(b) - progress(a) || alpha(label(a), label(b)));
}

/** Matches when `query` appears in one of the texts (case-insensitive). */
export function matchesQuery(query: string, ...texts: string[]): boolean {
  const needle = query.trim().toLowerCase();
  return !needle || texts.some((text) => text.toLowerCase().includes(needle));
}
