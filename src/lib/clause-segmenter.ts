/**
 * Splits contract text into clauses with fixed rules, so every stored clause is a verbatim
 * quote. A language model is only asked which laws a clause touches, never to rewrite it.
 */

const CLAUSE_START =
  /^(?:\d{1,2}(?:\.\d{1,2}){1,3}\.?|[A-Z]\d{1,2}\.|\d{1,2}[.)]|\(?[a-z][.)]|(?:Article|Section|Clause|Annex|Schedule)\s+[0-9A-Z]+[.:]?)\s+\S/;
const PAGE_MARK = /\bpage\s+\d+\s+of\s+\d+\b/i;
const MIN_CLAUSE_CHARS = 25;
const MAX_CLAUSE_CHARS = 1800;
export const MAX_CLAUSES = 160;

function isHeadingOnly(text: string): boolean {
  return text.length <= 70 && !/[.;:]$/.test(text.replace(/^\S+\s+/, ""));
}

function splitLong(text: string): string[] {
  if (text.length <= MAX_CLAUSE_CHARS) return [text];
  const parts: string[] = [];
  let current = "";
  for (const sentence of text.split(/(?<=[.;])\s+/)) {
    if (current && current.length + sentence.length + 1 > MAX_CLAUSE_CHARS) {
      parts.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) parts.push(current);
  return parts;
}

export function segmentContract(rawText: string): string[] {
  const lines = rawText.replace(/\r\n?/g, "\n").split("\n");
  const blocks: string[] = [];
  let current: string[] = [];
  const flush = () => {
    const text = current.join(" ").replace(/\s+/g, " ").trim();
    if (text) blocks.push(text);
    current = [];
  };

  const numbered = lines.filter((line) => CLAUSE_START.test(line.trim())).length >= 3;
  for (const raw of lines) {
    const line = raw.trim();
    if (PAGE_MARK.test(line)) continue;
    if (!line) {
      if (!numbered) flush();
      continue;
    }
    if (numbered && CLAUSE_START.test(line)) {
      const soFar = current.join(" ").trim();
      // Keep a bare heading ("9. Price") together with the first clause under it.
      if (!(CLAUSE_START.test(soFar) && isHeadingOnly(soFar))) flush();
    }
    current.push(line);
  }
  flush();

  return blocks
    .flatMap(splitLong)
    .filter((text) => text.length >= MIN_CLAUSE_CHARS)
    .slice(0, MAX_CLAUSES);
}
