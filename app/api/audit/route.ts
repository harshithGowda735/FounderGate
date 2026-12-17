import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { z } from "zod";
import { auditFormSchema } from "@/lib/agent/schemas";
import { allowRequest } from "@/lib/agent/rateLimit";
import { planQueries, planWidenedQueries } from "@/lib/agent/queryPlanner";
import { fetchPublicSources } from "@/lib/agent/liveFetcher";
import { extractSkepticEvidence } from "@/lib/agent/skepticExtractor";
import { verifyExtractedQuotes } from "@/lib/agent/quoteVerifier";
import { signAuditSession, signQuote } from "@/lib/agent/signatures";
import { putAudit } from "@/lib/agent/auditStore";
import { llmConfig, type LlmUsage } from "@/lib/agent/llm";
import type { AuditEvent, Source, SourceResult, TransparencyLedger } from "@/types/foundergate";
import type { FetchProgress } from "@/lib/agent/liveFetcher";

export const runtime = "nodejs";
export const maxDuration = 60;

const bodySchema = z.object({ form: auditFormSchema });
const encoder = new TextEncoder();
const MAX_BODY_BYTES = 64 * 1024;
const eventLine = (event: AuditEvent) => encoder.encode(`${JSON.stringify(event)}\n`);
const clientKey = (request: NextRequest) => request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
const emptyUsage: LlmUsage = { calls: 0, promptTokens: 0, completionTokens: 0, totalTokens: 0 };

export async function POST(request: NextRequest) {
  if (!allowRequest(clientKey(request))) return Response.json({ error: "Rate limit exceeded. Try again shortly." }, { status: 429 });
  let parsed: z.infer<typeof bodySchema>;
  try {
    const rawBody = await request.arrayBuffer();
    if (rawBody.byteLength > MAX_BODY_BYTES) return Response.json({ error: "Audit request is too large." }, { status: 413 });
    parsed = bodySchema.parse(JSON.parse(new TextDecoder().decode(rawBody)));
  } catch { return Response.json({ error: "Invalid audit request." }, { status: 400 }); }
  const auditId = randomUUID();
  const stream = new ReadableStream({ async start(controller) {
    const startedAt = performance.now();
    const sourceMap = new Map<string, SourceResult>();
    let usage = emptyUsage;
    const config = llmConfig();
    const currentSources = () => [...sourceMap.values()];
    const ledger = (): TransparencyLedger => ({ provider: config.provider, model: config.model, licenceType: config.licenceType, plan: config.plan, apiCalls: usage.calls, inputTokens: usage.promptTokens, outputTokens: usage.completionTokens, totalTokens: usage.totalTokens, durationMs: Math.round(performance.now() - startedAt), sourceResults: currentSources() });
    const send = (event: AuditEvent) => { if (!request.signal.aborted) controller.enqueue(eventLine(event)); };
    const sourceFinished = ({ result: sourceResult, round }: FetchProgress) => { const previous = sourceMap.get(sourceResult.source); const merged: SourceResult = round === "widened" && previous ? { ...sourceResult, documents: previous.documents + sourceResult.documents, status: previous.status === "ok" || sourceResult.status === "ok" ? "ok" : sourceResult.status } : sourceResult; sourceMap.set(sourceResult.source, merged); send({ type: "fetching", message: `${sourceResult.source} finished: ${merged.status}, ${merged.documents} documents.`, auditId, sourceResult: merged, sourceResults: currentSources(), round, widenedRound: round === "widened" }); };
    try {
      send({ type: "planning", message: "Planning four adversarial search queries.", auditId });
      const queries = planQueries(parsed.form);
      const widenedQueries = planWidenedQueries(parsed.form);
      send({ type: "fetching", message: "Fetching public discussions and reviews.", auditId, sourceResults: [{ source: "Hacker News", status: "pending", documents: 0 }, { source: "Stack Exchange", status: "pending", documents: 0 }, { source: "DuckDuckGo", status: "pending", documents: 0 }] });
      const fetched = await fetchPublicSources(queries, widenedQueries, sourceFinished, () => send({ type: "fetching", message: "Fewer than 5 unique documents returned. Running one widened round on Hacker News and Stack Exchange.", auditId, sourceResults: currentSources(), widenedRound: true }));
      const sources: Source[] = fetched.documents.map((document) => ({ id: document.id, title: document.title, url: document.url, fetchedAt: document.fetchedAt, text: document.text }));
      send({ type: "fetching", message: `${fetched.documents.length} unique public documents captured${fetched.widened ? " after one widened round" : ""}.`, auditId, sources, sourceResults: fetched.sourceResults, widenedRound: fetched.widened });
      if (!fetched.documents.length) { send({ type: "done", message: "No public evidence was returned. Try new wording or a narrower customer segment.", auditId, sources: [], sourceResults: fetched.sourceResults, verifiedQuotes: [], blockedQuotes: [], transparency: ledger() }); controller.close(); return; }
      send({ type: "extracting", message: "Asking the skeptic to separate pain from projection.", auditId, transparency: ledger() });
      const extracted = await extractSkepticEvidence(parsed.form, fetched.documents);
      usage = extracted.usage;
      send({ type: "verifying", message: "Verifying every quote against its own source.", auditId, transparency: ledger() });
      const verified = verifyExtractedQuotes(extracted.result, fetched.documents);
      const signed = verified.verifiedQuotes.map((quote) => ({ ...quote, signature: signQuote(auditId, quote) }));
      putAudit({ auditId, form: parsed.form, sources, documents: fetched.documents, verifiedQuotes: signed, blockedQuotes: verified.blockedQuotes, evidenceGaps: extracted.result.evidenceGaps });
      const auditToken = signAuditSession({ auditId, verifiedQuotes: signed, evidenceGaps: extracted.result.evidenceGaps, sources: sources.map((s) => ({ id: s.id, title: s.title, url: s.url })) });
      send({ type: "done", message: `${signed.length} quotes verified; ${verified.blockedQuotes.length} blocked.`, auditId, auditToken, sources, sourceResults: fetched.sourceResults, verifiedQuotes: signed, blockedQuotes: verified.blockedQuotes, evidenceGaps: extracted.result.evidenceGaps, usage, transparency: ledger() });
      controller.close();
    } catch (error) { const message = error instanceof Error ? error.message : "Audit failed."; send({ type: "error", message, auditId, sourceResults: currentSources(), usage, transparency: ledger(), error: { code: error instanceof Error && "code" in error ? String((error as Error & { code?: string }).code) : "audit_failed", message } }); controller.close(); }
  } });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-cache, no-transform", "x-content-type-options": "nosniff" } });
}
