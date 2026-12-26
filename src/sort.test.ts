import assert from "node:assert/strict";
import { test } from "node:test";
import { matchesQuery, sortItems } from "./sort.ts";

const rows = [
  { key: "break", p: 0 },
  { key: "add", p: 0 },
  { key: "be", p: 500 },
  { key: "ask", p: 500 },
  { key: "answer", p: 900 },
];
const label = (row: { key: string }) => row.key;
const progress = (row: { p: number }) => row.p;

test("highest progress first, ties and zero sorted alphabetically", () => {
  assert.deepEqual(sortItems(rows, "progress", label, progress).map(label), ["answer", "ask", "be", "add", "break"]);
});

test("az and za ignore progress", () => {
  assert.deepEqual(sortItems(rows, "az", label, progress).map(label), ["add", "answer", "ask", "be", "break"]);
  assert.deepEqual(sortItems(rows, "za", label, progress).map(label), ["break", "be", "ask", "answer", "add"]);
});

test("sortItems does not change the original array", () => {
  const before = rows.map(label);
  sortItems(rows, "az", label, progress);
  assert.deepEqual(rows.map(label), before);
});

test("matchesQuery matches any text, and empty matches all", () => {
  assert.equal(matchesQuery("", "add"), true);
  assert.equal(matchesQuery("NAMBAH", "add", "menambah"), true);
  assert.equal(matchesQuery("xyz", "add", "Menambahkan"), false);
});
