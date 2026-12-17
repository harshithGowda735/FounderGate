import { NextRequest } from "next/server";
import { z } from "zod";
import { getAudit } from "@/lib/agent/auditStore";
import { allowRequest } from "@/lib/agent/rateLimit";
import { getBiasMirror } from "@/lib/agent/biasMirror";
import { getProgress, isProgressMet } from "@/lib/audit-logic";
import { verifyAuditSession, verifyQuoteSignature } from "@/lib/agent/signatures";
import { synthesizeReceipt } from "@/lib/agent/synthesizer";
import { auditFormSchema, decisionSchema, triageSchema } from "@/lib/agent/schemas";
import type { Evidence, DecisionReceipt } from "@/types/foundergate";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({ auditId: z.string().uuid(), auditToken: z.string().min(1).optional(), form: auditFormSchema, evidence: z.array(z.object({ id: z.string().min(1).max(120), triage: triageSchema.nullable(), signature: z.string().regex(/^[a-f0-9]{64}$/) })).max(60), falsificationTest: z.string().trim().max(1000), decision: decisionSchema.nullable(), justification: z.string().trim().max(1000) });
const MAX_BODY_BYTES = 128 * 1024;
const clientKey = (request: NextRequest) => request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";

export async function POST(request: NextRequest) {
  if (!allowRequest(clientKey(request))) return Response.json({ error: "Rate limit exceeded. Try again shortly." }, { status: 429 });
  let body: z.infer<typeof bodySchema>;
  try {
    const rawBody = await request.arrayBuffer();
    if (rawBody.byteLength > MAX_BODY_BYTES) return Response.json({ error: "Checkpoint request is too large." }, { status: 413 });
    body = bodySchema.parse(JSON.parse(new TextDecoder().decode(rawBody)));
  } catch { return Response.json({ error: "Invalid checkpoint request." }, { status: 400 }); }
  const session = getAudit(body.auditId);
  const stateless = !session && body.auditToken ? verifyAuditSession(body.auditToken, body.auditId) : null;
  if (!session && !stateless) return Response.json({ error: "Audit session expired. Run the audit again." }, { status: 404 });
  const verifiedQuotes = session?.verifiedQuotes ?? stateless!.verifiedQuotes;
  const evidenceGaps = session?.evidenceGaps ?? stateless!.evidenceGaps;
  const verifiedById = new Map(verifiedQuotes.map((quote) => [quote.id, quote]));
  const docById = new Map(
    (session?.documents ?? stateless!.sources).map((doc) => [doc.id, { url: doc.url, title: doc.title }]),
  );
  const evidence: Evidence[] = [];
  for (const item of body.evidence) {
    const quote = verifiedById.get(item.id);
    if (!quote || !verifyQuoteSignature(body.auditId, quote, item.signature)) return Response.json({ error: "A verified quote signature did not match the server record." }, { status: 400 });
    const doc = docById.get(quote.documentId);
    evidence.push({ id: quote.id, sourceId: quote.sourceId, sourceUrl: doc?.url, sourceTitle: doc?.title, documentId: quote.documentId, column: quote.column, quote: quote.quote, rationale: quote.rationale, triage: item.triage, signature: item.signature });
  }
  const progress = getProgress(evidence);
  const biasMirror = getBiasMirror(evidence);
  const unlocked = isProgressMet(evidence) && body.falsificationTest.length >= 30 && body.decision !== null && (!biasMirror.triggered || body.justification.length >= 40);
  if (!unlocked || !body.decision) return Response.json({ unlocked: false, biasMirror, progress, receipt: null }, { status: 200 });
  try {
    const approved = evidence.filter((item) => item.triage === "valid" || item.triage === "critical-risk");
    const synthesis = await synthesizeReceipt(body.form, body.decision, body.falsificationTest, body.justification, approved, evidenceGaps);
    const receipt: DecisionReceipt = { product: body.form.product, icp: body.form.icp, assumption: body.form.assumption, decision: body.decision, falsificationTest: body.falsificationTest, justification: body.justification, positioningAngles: synthesis.result.positioningAngles, verifiedEvidence: approved, unprovenHypotheses: evidence.filter((item) => item.triage === "wrong-icp" || item.triage === "ai-misread"), momTestQuestions: synthesis.result.momTestQuestions, generatedAt: new Date().toISOString() };
    return Response.json({ unlocked: true, biasMirror, progress, receipt, positioningAngles: synthesis.result.positioningAngles, usage: synthesis.usage });
  } catch (error) { return Response.json({ error: error instanceof Error ? error.message : "Receipt synthesis failed.", code: error instanceof Error && "code" in error ? String((error as Error & { code?: string }).code) : "synthesis_failed" }, { status: 502 }); }
}
