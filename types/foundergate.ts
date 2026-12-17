export type AuditForm = {
  product: string;
  icp: string;
  assumption: string;
  action: string;
};

export type PipelineStage = {
  label: string;
  detail: string;
  tone: "emerald" | "amber" | "slate";
};

export type EvidenceColumn = "friction" | "switching";
export type Triage = "valid" | "wrong-icp" | "ai-misread" | "critical-risk";
export type Decision = "proceed" | "pivot" | "pause";

export type Source = {
  id: string;
  title: string;
  url: string;
  fetchedAt: string;
  text: string;
};

export type SourceStatus = "ok" | "empty" | "rate_limited" | "failed" | "pending";

export type SourceResult = {
  source: string;
  status: SourceStatus;
  documents: number;
  message?: string;
};

export type TransparencyLedger = {
  provider: "groq" | "gemini" | "ollama" | "not called";
  model: string;
  licenceType: "open-weight" | "proprietary" | "not applicable";
  plan: string;
  apiCalls: number;
  inputTokens: number;
  outputTokens: number;
  totalTokens: number;
  durationMs: number;
  sourceResults: SourceResult[];
};

export type Evidence = {
  id: string;
  sourceId: string;
  sourceUrl?: string;
  sourceTitle?: string;
  column: EvidenceColumn;
  quote: string;
  rationale: string;
  triage: Triage | null;
  documentId?: string;
  signature?: string;
};

export type VerifiedQuote = {
  id: string;
  documentId: string;
  sourceId: string;
  quote: string;
  column: EvidenceColumn;
  rationale: string;
  signature: string;
};

export type BlockedQuote = {
  id: string;
  documentId: string;
  sourceId: string;
  quote: string;
  reason: string;
};

export type AuditEvent = {
  type: "planning" | "fetching" | "extracting" | "verifying" | "done" | "error";
  message: string;
  auditId?: string;
  auditToken?: string;
  sources?: Source[];
  sourceResults?: SourceResult[];
  verifiedQuotes?: VerifiedQuote[];
  blockedQuotes?: BlockedQuote[];
  evidenceGaps?: string[];
  usage?: { calls: number; promptTokens: number; completionTokens: number; totalTokens: number };
  sourceResult?: SourceResult;
  round?: "initial" | "widened";
  widenedRound?: boolean;
  transparency?: TransparencyLedger;
  error?: { code: string; message: string };
};

export type CheckpointRequest = {
  auditId: string;
  form: AuditForm;
  evidence: Evidence[];
  falsificationTest: string;
  decision: Decision | null;
  justification: string;
};

export type BiasMirror = {
  triggered: boolean;
  frictionMisreadRatio: number;
  switchingValidRatio: number;
  message: string;
};

export type CheckpointInput = {
  evidence: Evidence[];
  falsificationTest: string;
  decision: Decision | null;
  justification: string;
};

export type MomTestQuestion = {
  id: string;
  question: string;
  gap: string;
};

export type PositioningAngle = {
  angle: string;
  quoteIds: string[];
};

export type DecisionReceipt = {
  product: string;
  icp: string;
  assumption: string;
  decision: Decision;
  falsificationTest: string;
  justification: string;
  positioningAngles?: PositioningAngle[];
  verifiedEvidence: Evidence[];
  unprovenHypotheses: Evidence[];
  momTestQuestions: MomTestQuestion[];
  generatedAt: string;
};

export type CheckpointResult = {
  unlocked: boolean;
  biasMirror: BiasMirror;
  progress: { friction: number; switching: number; required: { friction: number; switching: number } };
  receipt: DecisionReceipt | null;
  positioningAngles?: PositioningAngle[];
};
