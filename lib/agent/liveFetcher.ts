import type { Source, SourceResult } from "@/types/foundergate";
import type { PlannedQuery } from "@/lib/agent/queryPlanner";

export type LiveDocument = Source & { provider: "hn" | "stackexchange" | "duckduckgo" };
export type FetchProgress = { result: SourceResult; round: "initial" | "widened" };
export type FetchResult = { documents: LiveDocument[]; sourceResults: SourceResult[]; widened: boolean };
type ProviderResult = { documents: LiveDocument[]; result: SourceResult };
type SourceCallback = (progress: FetchProgress) => void;

const MAX_DOCUMENTS = 18;
const MAX_TEXT = 2400;
const entityMap: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&apos;": "'" };
export function stripHtml(value: string) { return value.replace(/<[^>]*>/g, " ").replace(/&(?:amp|lt|gt|quot|#39|apos);/g, (match) => entityMap[match] ?? match).replace(/\s+/g, " ").trim(); }

async function request(url: string) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000), headers: { accept: "application/json,text/html" } });
    if (response.status === 429) return { status: "rate_limited" as const, body: null };
    if (!response.ok) return { status: "failed" as const, body: null };
    return { status: "ok" as const, body: await response.text() };
  } catch (error) { return { status: "failed" as const, body: null, message: error instanceof Error ? error.message : "Source request failed." }; }
}

function dedupe(documents: LiveDocument[]) { const seen = new Set<string>(); return documents.filter((doc) => { if (!doc.url || seen.has(doc.url)) return false; seen.add(doc.url); return true; }).slice(0, MAX_DOCUMENTS); }
function result(source: string, status: SourceResult["status"], documents: number, message?: string): SourceResult { return { source, status, documents, ...(message ? { message } : {}) }; }

async function fetchHn(query: PlannedQuery): Promise<ProviderResult> {
  const response = await request(`https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query.query)}&tags=(comment,story)`);
  if (response.status !== "ok" || !response.body) return { documents: [], result: result("Hacker News", response.status, 0, response.message ?? "Hacker News returned no usable response.") };
  try {
    const data = JSON.parse(response.body) as { hits?: Array<{ objectID?: string; title?: string; story_title?: string; url?: string; story_url?: string; created_at?: string; comment_text?: string; story_text?: string }> };
    const documents = (data.hits ?? []).map((hit) => ({ id: `hn-${hit.objectID ?? crypto.randomUUID()}`, title: hit.title ?? hit.story_title ?? "Hacker News discussion", url: hit.url ?? hit.story_url ?? `https://news.ycombinator.com/item?id=${hit.objectID ?? "unknown"}`, fetchedAt: hit.created_at ?? new Date().toISOString(), text: stripHtml(hit.comment_text ?? hit.story_text ?? hit.title ?? "").slice(0, MAX_TEXT), provider: "hn" as const })).filter((doc) => doc.text);
    return { documents, result: result("Hacker News", documents.length ? "ok" : "empty", documents.length) };
  } catch { return { documents: [], result: result("Hacker News", "failed", 0, "Hacker News returned malformed JSON.") }; }
}

async function fetchStack(query: PlannedQuery): Promise<ProviderResult> {
  const response = await request(`https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${encodeURIComponent(query.query)}&site=stackoverflow&filter=withbody`);
  if (response.status !== "ok" || !response.body) return { documents: [], result: result("Stack Exchange", response.status, 0, response.message ?? "Stack Exchange returned no usable response.") };
  try {
    const data = JSON.parse(response.body) as { items?: Array<{ question_id?: number; title?: string; link?: string; creation_date?: number; body?: string }> };
    const documents = (data.items ?? []).map((item) => ({ id: `se-${item.question_id ?? crypto.randomUUID()}`, title: stripHtml(item.title ?? "Stack Exchange question"), url: item.link ?? "https://stackoverflow.com", fetchedAt: item.creation_date ? new Date(item.creation_date * 1000).toISOString() : new Date().toISOString(), text: stripHtml(item.body ?? item.title ?? "").slice(0, MAX_TEXT), provider: "stackexchange" as const })).filter((doc) => doc.text);
    return { documents, result: result("Stack Exchange", documents.length ? "ok" : "empty", documents.length) };
  } catch { return { documents: [], result: result("Stack Exchange", "failed", 0, "Stack Exchange returned malformed JSON.") }; }
}

async function fetchDdg(query: PlannedQuery): Promise<ProviderResult> {
  if (process.env.DDG_ENABLED !== "true") return { documents: [], result: result("DuckDuckGo", "empty", 0, "Optional source disabled.") };
  try {
    const response = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(query.query)}`, { signal: AbortSignal.timeout(6000), headers: { "user-agent": "FounderGate/1.0" } });
    if (response.status === 429) return { documents: [], result: result("DuckDuckGo", "rate_limited", 0) };
    if (!response.ok) return { documents: [], result: result("DuckDuckGo", "failed", 0) };
    const html = await response.text();
    const documents = [...html.matchAll(/result__a[^>]*href="([^"]+)"[^>]*>(.*?)<\/a>[\s\S]*?result__snippet[^>]*>(.*?)<\/a>/g)].slice(0, 6).map((match, index) => ({ id: `ddg-${index}`, title: stripHtml(match[2]), url: match[1], fetchedAt: new Date().toISOString(), text: stripHtml(match[3]).slice(0, MAX_TEXT), provider: "duckduckgo" as const }));
    return { documents, result: result("DuckDuckGo", documents.length ? "ok" : "empty", documents.length) };
  } catch (error) { return { documents: [], result: result("DuckDuckGo", "failed", 0, error instanceof Error ? error.message : "DuckDuckGo fetch failed.") }; }
}

async function runRound(queries: PlannedQuery[], round: "initial" | "widened", onSourceResult?: SourceCallback): Promise<{ documents: LiveDocument[]; sourceResults: SourceResult[] }> {
  const docsByProvider = new Map<string, LiveDocument[]>();
  const statusByProvider = new Map<string, SourceResult>();
  const tasks = queries.flatMap((query) => [fetchHn(query), fetchStack(query), fetchDdg(query)]);
  const results = await Promise.allSettled(tasks.map(async (task) => { const value = await task; const previousDocs = docsByProvider.get(value.result.source) ?? []; docsByProvider.set(value.result.source, [...previousDocs, ...value.documents]); const previous = statusByProvider.get(value.result.source); const merged: SourceResult = { source: value.result.source, status: previous?.status === "ok" || value.result.status === "ok" ? "ok" : value.result.status, documents: (previous?.documents ?? 0) + value.result.documents, message: value.result.message ?? previous?.message }; statusByProvider.set(value.result.source, merged); onSourceResult?.({ result: merged, round }); return value; }));
  results.forEach((item) => { if (item.status === "rejected") { const failed = result("Unknown source", "failed", 0, item.reason instanceof Error ? item.reason.message : "Source failed."); onSourceResult?.({ result: failed, round }); } });
  const documents = dedupe([...docsByProvider.values()].flat());
  return { documents, sourceResults: [...statusByProvider.values()] };
}

export async function fetchPublicSources(queries: PlannedQuery[], widenedQueries: PlannedQuery[] = [], onSourceResult?: SourceCallback, onWidenedRound?: () => void): Promise<FetchResult> {
  const initial = await runRound(queries, "initial", onSourceResult);
  if (initial.documents.length >= 5 || widenedQueries.length === 0) return { ...initial, widened: false };
  onWidenedRound?.();
  const widened = await runRound(widenedQueries, "widened", onSourceResult);
  const combined = dedupe([...initial.documents, ...widened.documents]);
  const statuses = new Map<string, SourceResult>();
  [...initial.sourceResults, ...widened.sourceResults].forEach((item) => { const previous = statuses.get(item.source); statuses.set(item.source, { source: item.source, status: previous?.status === "ok" || item.status === "ok" ? "ok" : item.status, documents: (previous?.documents ?? 0) + item.documents, message: item.message ?? previous?.message }); });
  return { documents: combined, sourceResults: [...statuses.values()], widened: true };
}
