import assert from "node:assert/strict";
import { test } from "node:test";
import { visibleOptions } from "./comboboxOptions.ts";

const options = Array.from({ length: 10 }, (_, i) => ({ value: String(i), label: `Opsi ${i}` }));

test("everything shows without a limit", () => {
  assert.deepEqual(visibleOptions(options, undefined, 0, ""), { shown: options, hidden: 0 });
});

test("limit cuts the list and counts the rest", () => {
  const result = visibleOptions(options, 4, 4, "");
  assert.equal(result.shown.length, 4);
  assert.equal(result.hidden, 6);
});

test("limit is ignored while searching", () => {
  assert.deepEqual(visibleOptions(options, 4, 4, "op"), { shown: options, hidden: 0 });
});

test("visible beyond the total", () => {
  assert.equal(visibleOptions(options, 4, 99, "").hidden, 0);
});
