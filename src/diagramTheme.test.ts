import assert from "node:assert/strict";
import test from "node:test";
import { render } from "mermaid";
import { diagramTheme, withStyles } from "./diagramTheme.ts";

const tokens: Record<string, string> = { "--bg": "#fdfdfe", "--bg-subtle": "#eeeeef", "--bg-muted": "#dddddf", "--fg": "#123456", "--fg-faint": "#654321", "--fg-muted": "#223344", "--accent": "#aa0011" };
const read = (name: string) => tokens[name] ?? "";
const draw = async (code: string) => (await render("x", withStyles(code, read), { config: { ...diagramTheme(read, "sans-serif"), securityLevel: "strict" } })).svg;

test("a diagram has the colors of the theme", async () => {
  const svg = await draw("flowchart TD\n  a[Start] --> b{Done?}");
  for (const color of ["#123456", "#654321", "#fdfdfe"]) assert.ok(svg.includes(color), color);
});

test("a box can have a style, and other diagrams stay as they are", async () => {
  const svg = await draw("%% a comment\nflowchart TD\n  a[Start]:::accent --> b[ls -la]:::code");
  assert.match(svg, /#aa0011/);
  assert.match(svg, /monospace/);
  assert.equal(withStyles("sequenceDiagram\n  A->>B: Hi", read), "sequenceDiagram\n  A->>B: Hi");
});

test("text in a diagram cannot run anything", async () => {
  const svg = await draw('flowchart TD\n  a["<img src=x onerror=alert(1)><script>alert(1)</script>"] --> b\n  click b "javascript:alert(1)"');
  assert.doesNotMatch(svg, /<(script|img|foreignObject|iframe)|javascript:|<[^>]+\son\w+=/i);
});

test("a diagram cannot lower the security level", async () => {
  const svg = await draw('%%{init: {"securityLevel": "loose", "flowchart": {"htmlLabels": true}}}%%\nflowchart TD\n  a["<b onclick=alert(1)>x</b>"]\n  click a "javascript:alert(1)"');
  assert.doesNotMatch(svg, /javascript:|<[^>]+\son\w+=/i);
});
