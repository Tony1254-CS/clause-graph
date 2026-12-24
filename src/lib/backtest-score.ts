import type { BacktestScore } from "./simulate-types";

/** Compares the flagged clauses with the ones that mirror what the regulator objected to. */
export function scoreBacktest(
  clauses: { id: string; risky?: boolean }[],
  flaggedIds: string[],
): BacktestScore {
  const flagged = new Set(flaggedIds);
  const ids = (risky: boolean, isFlagged: boolean) =>
    clauses
      .filter((c) => Boolean(c.risky) === risky && flagged.has(c.id) === isFlagged)
      .map((c) => c.id);
  return {
    caught: ids(true, true),
    missed: ids(true, false),
    falseAlarms: ids(false, true),
    cleared: ids(false, false),
  };
}
