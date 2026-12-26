export type ComboboxOption = { value: string; label: string };

export function visibleOptions(options: readonly ComboboxOption[], limit: number | undefined, visible: number, search: string): { shown: ComboboxOption[]; hidden: number } {
  const shown = limit && !search ? options.slice(0, visible) : [...options];
  return { shown, hidden: options.length - shown.length };
}
