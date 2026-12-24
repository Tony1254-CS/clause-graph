export function validateExtractedClauses(raw: unknown, text: string, validIds: Set<string>) {
  const payload = raw as { clauses?: unknown } | null;
  if (!Array.isArray(payload?.clauses)) throw new Error("AI returned an invalid clause list.");
  const normalize = (value: string) => value.normalize("NFKC").replace(/\s+/g, " ").trim();
  const source = normalize(text);
  const clauses = payload.clauses.map((item: unknown) => {
    const clause = item as { text?: unknown; linked_regs?: unknown } | null;
    if (!clause || typeof clause.text !== "string" || !clause.text.trim())
      throw new Error("AI returned an empty clause.");
    if (!source.includes(normalize(clause.text)))
      throw new Error("AI clause does not match the source document. Retry extraction.");
    return {
      text: clause.text.trim(),
      linked_regs: Array.isArray(clause.linked_regs)
        ? clause.linked_regs.filter(
            (id): id is string => typeof id === "string" && validIds.has(id),
          )
        : [],
    };
  });
  if (!clauses.length) throw new Error("No clauses extracted.");
  return clauses;
}
