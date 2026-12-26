import assert from "node:assert/strict";
import { test } from "node:test";
import { csvCell } from "./csvCell.ts";

test("text that a spreadsheet would run as a formula is neutralised", () => {
  assert.equal(csvCell("=1+1"), "'=1+1");
  assert.equal(csvCell("@SUM(A1)"), "'@SUM(A1)");
  assert.equal(csvCell("+cmd"), "'+cmd");
  assert.equal(csvCell("-a"), "'-a");
  assert.equal(csvCell("\t=1"), "'\t=1");
  assert.equal(csvCell('=HYPERLINK("x","y")'), `"'=HYPERLINK(""x"",""y"")"`);
});

test("numbers and plain text stay as they are", () => {
  assert.equal(csvCell(-5), "-5");
  assert.equal(csvCell("-5.2"), "-5.2");
  assert.equal(csvCell("a-b"), "a-b");
  assert.equal(csvCell(null), "");
});

test("separators, quotes and line breaks are quoted", () => {
  assert.equal(csvCell("a,b"), '"a,b"');
  assert.equal(csvCell("a\rb"), '"a\rb"');
});
