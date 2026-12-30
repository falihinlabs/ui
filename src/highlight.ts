export type CodePart = "comment" | "string" | "name" | "key" | "keyword" | "number";
export type CodeToken = { text: string; part?: CodePart };

// Every repeat has an end or a limit, so odd input cannot make the search slow.
const END = String.raw`$(?![\s\S])`;
const STRING = String.raw`(?<string>'(?:[^'\\\n]|\\.){0,500}'|"(?:[^"\\\n]|\\.){0,500}"|\x60(?:[^\x60\\]|\\.){0,2000}\x60)`;
const NUMBER = String.raw`(?<number>\b\d[\d_]*(?:\.\d+)*(?:%|[a-z]{1,4})?\b)`;
const CALL = String.raw`(?<name>[A-Za-z_$][\w$]{0,100}(?=\())`;
const KEY = String.raw`(?<key>(?<![\w$-])[A-Za-z_$][\w$-]{0,100}(?=:\s))`;
const HASH = String.raw`(?<comment>(?<=^|\s)#.*)`;
const SLASH = String.raw`(?<comment>\/\/.*|\/\*[\s\S]*?(?:\*\/|${END}))`;
const words = (list: string) => String.raw`(?<keyword>\b(?:${list.replaceAll(" ", "|")})\b)`;

const SCRIPT = [
  SLASH, STRING,
  words("abstract as async await break case catch class const continue default delete do else enum export extends false final finally for from func fn function go if impl implements import in instanceof interface let match mod mut namespace new nil null of package private protected pub public return self static struct super switch this throw trait true try type typeof undefined use var void while yield"),
  CALL, KEY, NUMBER,
];
const MARKUP = [
  String.raw`(?<comment><!--[\s\S]*?(?:-->|${END}))`,
  String.raw`(?<string>(?<==)(?:"[^"]{0,2000}"|'[^']{0,2000}'))`,
  String.raw`(?<name>(?<=<\/?)[A-Za-z][\w:.-]{0,100})`,
  String.raw`(?<key>(?<=\s)[@:A-Za-z][\w:.-]{0,100}(?==))`,
];
const STYLE = [
  SLASH, STRING,
  String.raw`(?<number>#[\da-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:%|[a-z]{1,4})?)`,
  String.raw`(?<keyword>@[\w-]{1,50}|!important)`,
  String.raw`(?<key>(?<![\w-])-{0,2}[a-z][\w-]{0,100}(?=\s?:\s))`, CALL,
];
const SHELL = [
  HASH, STRING,
  String.raw`(?<key>(?<=\s)--?[A-Za-z][\w-]{0,100})`,
  words("if then elif else fi for in do done while case esac function return export param foreach"),
  String.raw`(?<name>(?<=(?:^|[|;&]\s)[ \t]{0,40}(?:sudo\s)?)[\w./-]{1,200}(?=\s|$))`, NUMBER,
];
const DATA = [
  HASH,
  String.raw`(?<key>"(?:[^"\\\n]|\\.){0,500}"(?=\s?:)|(?<=^[ \t-]{0,80})[\w.-]{1,200}(?=\s?[:=]))`,
  STRING, words("true false null yes no on off"), NUMBER,
];

const PARTS: Record<string, string[]> = {
  typescript: SCRIPT, tsx: SCRIPT, javascript: SCRIPT, jsx: SCRIPT, rust: SCRIPT, php: SCRIPT, go: SCRIPT, java: SCRIPT,
  html: MARKUP, xml: MARKUP, vue: MARKUP, svelte: MARKUP,
  css: STYLE, scss: STYLE,
  bash: SHELL, powershell: SHELL,
  json: DATA, yaml: DATA, toml: DATA, dotenv: DATA,
  python: [HASH, STRING, words("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None not or pass raise return self True try while with yield"), CALL, NUMBER],
  sql: [String.raw`(?<comment>--.*|\/\*[\s\S]*?(?:\*\/|${END}))`, STRING, words("add all alter and as asc begin between by case commit create default delete desc distinct drop else end exists foreign from group having in index inner insert into is join key left like limit not null offset on or order outer primary references returning right rollback select set table then union unique update values when where with"), CALL, NUMBER],
};
const cache = new Map<string, RegExp>();

function patternOf(language: string): RegExp | undefined {
  if (!Object.hasOwn(PARTS, language)) return undefined;
  let pattern = cache.get(language);
  if (!pattern) cache.set(language, (pattern = new RegExp(PARTS[language]!.join("|"), language === "sql" ? "gim" : "gm")));
  return pattern;
}

/** Splits code into colored parts. `language` is an id of `codeLanguages`; plain text and unknown languages stay in one piece. The texts together are always the same as `code`. */
export function highlightCode(code: string, language?: string): CodeToken[] {
  const pattern = language ? patternOf(language) : undefined;
  if (!pattern) return [{ text: code }];
  const tokens: CodeToken[] = [];
  let end = 0;
  for (const match of code.matchAll(pattern)) {
    const part = Object.entries(match.groups ?? {}).find(([, text]) => text !== undefined)?.[0] as CodePart | undefined;
    if (match.index > end) tokens.push({ text: code.slice(end, match.index) });
    tokens.push({ text: match[0], part });
    end = match.index + match[0].length;
  }
  if (end < code.length) tokens.push({ text: code.slice(end) });
  return tokens;
}
