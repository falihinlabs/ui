export type Point = readonly [x: number, y: number];

/** Curved SVG path through every point (monotone cubic): a curve never goes past the values of its two ends. */
export function smoothPath(points: Point[]): string {
  const first = points[0];
  if (!first) return "";
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i]![1]) / (x - points[i]![0]));
  const tangents = points.map((_, i) => {
    const before = slopes[i - 1] ?? slopes[i] ?? 0;
    const after = slopes[i] ?? before;
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  return points.slice(1).reduce((path, [x, y], i) => {
    const [fromX, fromY] = points[i]!;
    const third = (x - fromX) / 3;
    return `${path}C${fromX + third},${fromY + third * tangents[i]!} ${x - third},${y - third * tangents[i + 1]!} ${x},${y}`;
  }, `M${first[0]},${first[1]}`);
}
