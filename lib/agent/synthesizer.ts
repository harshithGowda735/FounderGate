import { callLlm, type LlmUsage } from "@/lib/agent/llm";
import { synthesisResultSchema, type SynthesisResult } from "@/lib/agent/schemas";
import type { AuditForm, Decision, Evidence } from "@/types/foundergate";

export async function synthesizeReceipt(form: AuditForm, decision: Decision, falsificationTest: string, justification: string, approvedEvidence: Evidence[], evidenceGaps: string[]): Promise<{ result: SynthesisResult; usage: LlmUsage }> {
  const response = await callLlm("You are a rigorous research synthesizer. Use only approved evidence supplied by the server. Do not invent quotes, citations, statistics, or praise. Return only JSON matching the schema. Mom Test questions must ask about past behavior, not willingness to pay.", JSON.stringify({ founder: form, decision, falsificationTest, justification, approvedEvidence, evidenceGaps, schema: { positioningAngles: [{ angle: "concise positioning angle", quoteIds: ["known evidence id"] }], momTestQuestions: [{ id: "q1", question: "past behavior question", gap: "gap" }] } }), synthesisResultSchema);
  const ids = new Set(approvedEvidence.map((item) => item.id));
  if (response.data.positioningAngles.some((angle) => angle.quoteIds.some((id) => !ids.has(id)))) throw new Error("The synthesizer cited an unknown evidence ID.");
  return { result: response.data, usage: response.usage };
}
