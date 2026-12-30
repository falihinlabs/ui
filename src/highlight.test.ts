import assert from "node:assert/strict";
import { test } from "node:test";
import { codeLanguages } from "./codeLanguages.ts";
import { highlightCode, type CodePart } from "./highlight.ts";

const partOf = (code: string, language: string, text: string): CodePart | undefined => highlightCode(code, language).find((token) => token.text === text)?.part;

test("the parts of common languages", () => {
  assert.equal(partOf('const a = "b"; // c', "typescript", "const"), "keyword");
  assert.equal(partOf('const a = "b"; // c', "typescript", '"b"'), "string");
  assert.equal(partOf('const a = "b"; // c', "typescript", "// c"), "comment");
  assert.equal(partOf("sudo nmap -p 80 host # scan", "bash", "nmap"), "name");
  assert.equal(partOf("sudo nmap -p 80 host # scan", "bash", "-p"), "key");
  assert.equal(partOf("sudo nmap -p 80 host # scan", "bash", "# scan"), "comment");
  assert.equal(partOf('{ "port": 80 }', "json", '"port"'), "key");
  assert.equal(partOf("a { color: #fff; }", "css", "#fff"), "number");
  assert.equal(partOf('<a href="/x">for</a>', "html", '"/x"'), "string");
  assert.equal(partOf('<a href="/x">for</a>', "html", "for"), undefined);
  assert.equal(partOf("select * from users", "sql", "select"), "keyword");
  assert.equal(partOf("def f(x): # note", "python", "# note"), "comment");
});

test("no text is lost or added in any language", () => {
  const samples = ["", "\n", "a 'b", '"x\\', "/* open", "<!-- open", "it's `x` # y -- z // w\n\t<b a='1'>&amp;</b>\r\nкод 🙂"];
  for (const language of Object.keys(codeLanguages)) for (const code of samples) assert.equal(highlightCode(code, language).map(({ text }) => text).join(""), code, language);
});

test("text, unknown languages and names of built-in properties stay plain", () => {
  for (const language of ["text", "zzz", "constructor", "__proto__", undefined]) assert.deepEqual(highlightCode("const a = 1", language), [{ text: "const a = 1" }]);
});

test("odd input stays fast", () => {
  for (const piece of [" ", '"\\', "/*", "<!--", "a", "'", "`", "-", "<a ", "a.", "1.1", "1_"]) {
    const code = piece.repeat(20_000);
    for (const language of Object.keys(codeLanguages)) {
      const start = performance.now();
      highlightCode(code, language);
      assert.ok(performance.now() - start < 1500, `${language} ${JSON.stringify(piece)} took ${performance.now() - start} ms`);
    }
  }
});
