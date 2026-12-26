import assert from "node:assert/strict";
import test from "node:test";
import { smoothPath, type Point } from "./smoothPath.ts";

test("curve passes every point and never leaves the range of its two ends", () => {
  const points: Point[] = [[0, 100], [10, 100], [20, 0], [30, 90], [40, 95], [50, 100]];
  const curves = smoothPath(points).split("C").slice(1).map((part) => part.split(" ").map((pair) => pair.split(",").map(Number)));
  curves.forEach((curve, i) => {
    const [low, high] = [points[i]![1], points[i + 1]![1]].sort((a, b) => a - b) as [number, number];
    assert.deepEqual(curve[2], [...points[i + 1]!]);
    for (const [, y] of curve) assert.ok(y! >= low - 1e-9 && y! <= high + 1e-9, `${y} di luar ${low}..${high}`);
  });
  assert.equal(smoothPath([]), "");
  assert.equal(smoothPath([[1, 2]]), "M1,2");
});
