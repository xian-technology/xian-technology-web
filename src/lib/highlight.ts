// Static syntax highlighting for the code shown on the site, done at build time.

import type { Language } from "../data";

const KEYWORDS: Record<Language, string> = {
  python: "def|return|assert|if|elif|else|for|in|not|and|or|import|from|with|as|True|False|None",
  shell: "uv|run|xian",
};
const BUILTINS = "Hash|Variable|LogEvent|indexed|ctx|int|str|bool|decimal|print|os";

const pattern = (keywords: string) =>
  new RegExp(
    [
      String.raw`(?<comment>#[^\n]*)`,
      String.raw`(?<string>"[^"\n]*"|'[^'\n]*')`,
      String.raw`(?<decorator>@\w+)`,
      String.raw`(?<flag>(?<![\w-])--[\w-]+)`,
      String.raw`\b(?<keyword>${keywords})\b`,
      String.raw`\b(?<builtin>${BUILTINS})\b`,
      String.raw`(?<number>\b\d[\d_.]*\b)`,
      String.raw`(?<function>\b\w+(?=\())`,
    ].join("|"),
    "g",
  );

const TOKEN: Record<Language, RegExp> = {
  python: pattern(KEYWORDS.python),
  shell: pattern(KEYWORDS.shell),
};

export type Token = [kind: string, text: string];

/** Split source into [kind, text] pairs; plain text has the kind "". */
export function tokens(source: string, language: Language = "python"): Token[] {
  const result: Token[] = [];
  let position = 0;
  for (const match of source.matchAll(TOKEN[language])) {
    if (match.index > position) result.push(["", source.slice(position, match.index)]);
    const kind = Object.entries(match.groups ?? {}).find(([, text]) => text !== undefined)?.[0] ?? "";
    result.push([kind, match[0]]);
    position = match.index + match[0].length;
  }
  if (position < source.length) result.push(["", source.slice(position)]);
  return result;
}
