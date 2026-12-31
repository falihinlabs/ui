import assert from "node:assert/strict";
import { test } from "node:test";
import { fileSize, isAccepted } from "./fileRules.ts";

const file = (name: string, type = "") => ({ name, type, size: 1 });

test("accept works with extensions, types and groups of types", () => {
  assert.ok(isAccepted(file("a.PDF"), ".pdf, image/*"));
  assert.ok(isAccepted(file("a.png", "image/png"), ".pdf, image/*"));
  assert.ok(isAccepted(file("a.png", "image/png"), "image/png"));
  assert.ok(isAccepted(file("a.exe")));
  assert.ok(!isAccepted(file("a.pdf.exe", "application/x-msdownload"), ".pdf,image/*"));
  assert.ok(!isAccepted(file("image", "imagex/png"), "image/*"));
});

test("sizes are short", () => {
  assert.deepEqual([0, 512, 1536, 5 * 1024 ** 2, 3 * 1024 ** 4].map((size) => fileSize(size)), ["0 B", "512 B", "1.5 KB", "5 MB", "3,072 GB"]);
});
