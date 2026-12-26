import assert from "node:assert/strict";
import { test } from "node:test";
import { codeLanguages, extensionLanguage, extensionOf, languageOf } from "./codeLanguages.ts";

const tones = ["neutral", "brand", "success", "warning", "danger", "info"];

test("every language is valid and every extension points to one", () => {
  for (const [id, lang] of Object.entries(codeLanguages)) {
    assert.ok(lang.name, id);
    assert.ok(tones.includes(lang.tone), id);
  }
  for (const [ext, id] of Object.entries(extensionLanguage)) {
    assert.match(ext, /^[a-z0-9]+$/, ext);
    assert.ok(id in codeLanguages, ext + " -> " + id);
  }
});

test("extensionOf", () => {
  assert.equal(extensionOf("globals.css"), "css");
  assert.equal(extensionOf("a/b.test.TS"), "ts");
  assert.equal(extensionOf("Dockerfile"), undefined);
  assert.equal(extensionOf(undefined), undefined);
});

test("languageOf: lang wins over file, aliases work, unknown is undefined", () => {
  assert.equal(languageOf("a.ts"), "typescript");
  assert.equal(languageOf("a.ts", "bash"), "bash");
  assert.equal(languageOf(undefined, "sh"), "bash");
  assert.equal(languageOf("a.yml"), "yaml");
  assert.equal(languageOf(undefined, "YAML"), "yaml");
  assert.equal(languageOf("a.zzz"), undefined);
  assert.equal(languageOf(), undefined);
});

test("languageOf: language name without a file, and lang overrides a different extension", () => {
  assert.equal(languageOf(undefined, "python"), "python");
  assert.equal(languageOf("catatan.txt", "rust"), "rust");
});
