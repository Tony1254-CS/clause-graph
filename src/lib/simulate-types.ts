export type Severity = "low" | "medium" | "high";

/** A clause quoted from the stored contract. The text comes from the database, not from the model. */
export type ClauseEvidence = {
  clause_id: string;
  text: string;
  reason: string;
};

export type ImpactEntry = {
  contract_id: string;
  severity: Severity;
  suggested_amendment: string;
  clauses?: ClauseEvidence[];
};

export type SimulationResult = {
  impacts: ImpactEntry[];
  summary?: string;
  fallback?: boolean;
  /** Set when the main model was busy and a weaker one answered. */
  backup_model?: string;
  citation_verification?: import("./citation-verify.types").CitationVerificationSummary;
};

export type RunType = "reactive" | "forecast" | "what_if";

export type SimulateInput = {
  regulationText: string;
  runType?: RunType;
  regulationId?: string;
};

/** How a blind backtest did against the clauses the regulator actually objected to. */
export type BacktestScore = {
  caught: string[];
  missed: string[];
  falseAlarms: string[];
  cleared: string[];
};

export type BacktestResult = SimulationResult & { score: BacktestScore };
