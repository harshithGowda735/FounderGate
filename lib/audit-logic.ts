import type { BiasMirror, CheckpointInput, CheckpointResult, DecisionReceipt, Evidence, EvidenceColumn, MomTestQuestion, Source, Triage } from "@/types/foundergate";

export const TRIAGE_LABELS: Record<Triage, string> = { valid: "Valid Signal", "wrong-icp": "Wrong ICP", "ai-misread": "AI Misread", "critical-risk": "Critical Risk" };

export function normalizeQuote(value: string) { return value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\s+/g, " ").trim(); }
export function verifyQuote(quote: string, sourceText: string) { return normalizeQuote(sourceText).includes(normalizeQuote(quote)); }
export function verifiedEvidence(evidence: Evidence[], sources: Source[]) { return evidence.filter((item) => { const source = sources.find((candidate) => candidate.id === item.sourceId); return source ? verifyQuote(item.quote, source.text) : false; }); }

export function getProgress(evidence: Evidence[]) { const result = { friction: 0, switching: 0, required: { friction: 0, switching: 0 } }; (['friction', 'switching'] as EvidenceColumn[]).forEach((column) => { const cards = evidence.filter((item) => item.column === column); const triaged = cards.filter((item) => item.triage !== null).length; result[column] = cards.length ? triaged / cards.length : 0; result.required[column] = Math.ceil(cards.length * .7); }); return result; }
export function isProgressMet(evidence: Evidence[]) { const progress = getProgress(evidence); return (['friction', 'switching'] as EvidenceColumn[]).every((column) => evidence.filter((item) => item.column === column).filter((item) => item.triage !== null).length >= progress.required[column]); }
export function getBiasMirror(evidence: Evidence[]): BiasMirror { const friction = evidence.filter((item) => item.column === "friction" && item.triage); const switching = evidence.filter((item) => item.column === "switching" && item.triage); const misread = friction.filter((item) => item.triage === "wrong-icp" || item.triage === "ai-misread").length; const validSwitching = switching.filter((item) => item.triage === "valid").length; const frictionMisreadRatio = friction.length ? misread / friction.length : 0; const switchingValidRatio = switching.length ? validSwitching / switching.length : 0; const triggered = friction.length > 0 && switching.length > 0 && frictionMisreadRatio >= .75 && switchingValidRatio >= .5; return { triggered, frictionMisreadRatio, switchingValidRatio, message: triggered ? "Your friction triage is leaning skeptical while switching pain is leaning optimistic. Add a reason before you unlock the brief." : "No bias pattern detected in the current triage." }; }
export function canUnlock(input: CheckpointInput) { const bias = getBiasMirror(input.evidence); return isProgressMet(input.evidence) && input.falsificationTest.trim().length >= 30 && input.decision !== null && (!bias.triggered || input.justification.trim().length >= 40); }
export function checkpointInputsChanged(previous: CheckpointInput, current: CheckpointInput) { return previous.falsificationTest !== current.falsificationTest || previous.decision !== current.decision || previous.justification !== current.justification || previous.evidence.some((item, index) => item.id !== current.evidence[index]?.id || item.triage !== current.evidence[index]?.triage); }

const questions: MomTestQuestion[] = [
  { id: "q1", question: "Tell me about the last time you chased a late invoice. What happened first?", gap: "past behavior" },
  { id: "q2", question: "What have you tried to keep client payment follow-up from slipping?", gap: "existing workaround" },
  { id: "q3", question: "How did your team decide whether a reminder was safe to send?", gap: "decision process" },
  { id: "q4", question: "What made you keep or abandon the last tool you tested for this workflow?", gap: "switching behavior" },
  { id: "q5", question: "Walk me through the next invoice that is likely to need a reminder.", gap: "near-term signal" },
];

export function submitCheckpoint(input: CheckpointInput & { product?: string; icp?: string; assumption?: string }): CheckpointResult { const biasMirror = getBiasMirror(input.evidence); const progress = getProgress(input.evidence); const unlocked = canUnlock(input); if (!unlocked || !input.decision) return { unlocked: false, biasMirror, progress, receipt: null }; const receipt: DecisionReceipt = { product: input.product ?? "LedgerLoop", icp: input.icp ?? "Boutique creative agencies (5–15 people)", assumption: input.assumption ?? "Agencies lose 10+ hrs/mo chasing late invoices and will pay $49/mo for fully automated client reminders.", decision: input.decision, falsificationTest: input.falsificationTest.trim(), justification: input.justification.trim(), verifiedEvidence: input.evidence.filter((item) => item.triage === "valid" || item.triage === "critical-risk"), unprovenHypotheses: input.evidence.filter((item) => item.triage === "wrong-icp" || item.triage === "ai-misread"), momTestQuestions: questions, generatedAt: new Date().toISOString() }; return { unlocked: true, biasMirror, progress, receipt }; }
export function receiptToMarkdown(receipt: DecisionReceipt) {
  const formatEvidence = (item: Evidence, fallback: Triage) => {
    const label = TRIAGE_LABELS[item.triage ?? fallback];
    const urlPart = item.sourceUrl ? ` (${item.sourceUrl})` : "";
    return `- "${item.quote}" — ${label}${urlPart}`;
  };
  const anglesSection = receipt.positioningAngles?.length
    ? [``, `## Positioning brief`, ...receipt.positioningAngles.map((a) => `- ${a.angle} [${a.quoteIds.join(", ")}]`)]
    : [];
  return [
    `# FounderGate Decision Receipt`,
    ``,
    `- **Product:** ${receipt.product}`,
    `- **ICP:** ${receipt.icp}`,
    `- **Assumption:** ${receipt.assumption}`,
    `- **Generated at:** ${receipt.generatedAt}`,
    ``,
    `## Decision`,
    receipt.decision,
    ...anglesSection,
    ``,
    `## Falsification test`,
    receipt.falsificationTest,
    ``,
    `## Justification`,
    receipt.justification || "N/A (Bias Mirror not triggered)",
    ``,
    `## Verified evidence`,
    ...(receipt.verifiedEvidence.length ? receipt.verifiedEvidence.map((item) => formatEvidence(item, "valid")) : [`- None`]),
    ``,
    `## Unproven hypotheses`,
    ...(receipt.unprovenHypotheses.length ? receipt.unprovenHypotheses.map((item) => formatEvidence(item, "ai-misread")) : [`- None`]),
    ``,
    `## Mom Test questions`,
    ...receipt.momTestQuestions.map((item) => `- ${item.question} (${item.gap})`),
  ].join("\n");
}
export function receiptToJson(receipt: DecisionReceipt) { return JSON.stringify(receipt, null, 2); }
