/** Page numbers to show; `null` marks skipped pages. */
export function pageRange(page: number, count: number): (number | null)[] {
  const wanted = Array.from({ length: count }, (_, index) => index + 1).filter((item) => count <= 5 || item === 1 || item === count || Math.abs(item - page) <= 1);
  return wanted.flatMap((item, index) => (index > 0 && item - wanted[index - 1]! > 1 ? [null, item] : [item]));
}
