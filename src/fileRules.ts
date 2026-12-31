export type FileLike = { name: string; type: string; size: number };

/** Whether a file fits the `accept` of a file input: `.pdf`, `image/png` or `image/*`, separated by commas. */
export function isAccepted({ name, type }: FileLike, accept = "") {
  const rules = accept.toLowerCase().split(",").map((rule) => rule.trim()).filter(Boolean);
  if (rules.length === 0) return true;
  return rules.some((rule) => (rule.startsWith(".") ? name.toLowerCase().endsWith(rule) : rule.endsWith("/*") ? type.toLowerCase().startsWith(rule.slice(0, -1)) : type.toLowerCase() === rule));
}

/** `1536` is `1.5 KB`. */
export function fileSize(bytes: number, language = "en-US") {
  const units = ["B", "KB", "MB", "GB"];
  const unit = bytes < 1 ? 0 : Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  return `${new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(bytes / 1024 ** unit)} ${units[unit]}`;
}
