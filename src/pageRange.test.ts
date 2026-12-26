import assert from "node:assert/strict";
import { test } from "node:test";
import { pageRange } from "./pageRange.ts";

test("keeps the first, last, and neighbouring pages", () => {
  assert.deepEqual(pageRange(1, 1), [1]);
  assert.deepEqual(pageRange(3, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageRange(10, 20), [1, null, 9, 10, 11, null, 20]);
  assert.deepEqual(pageRange(20, 20), [1, null, 19, 20]);
});
