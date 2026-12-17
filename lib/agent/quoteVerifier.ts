import type { BlockedQuote, VerifiedQuote } from "@/types/foundergate";
import type { ExtractorResult } from "@/lib/agent/schemas";
import type { LiveDocument } from "@/lib/agent/liveFetcher";

export function normalizeForVerification(value: string) { return value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/\s+/g, " ").trim(); }

export function verifyExtractedQuotes(extracted: ExtractorResult, documents: LiveDocument[]) {
  const verifiedQuotes: Array<Omit<VerifiedQuote, "signature">> = [];
  const blockedQuotes: BlockedQuote[] = [];
  extracted.quotes.forEach((item, index) => {
    const document = documents.find((candidate) => candidate.id === item.documentId);
    const id = `quote-${index + 1}`;
    if (!document) { blockedQuotes.push({ id, documentId: item.documentId, sourceId: "unknown", quote: item.quote, reason: "The cited document was not part of this audit." }); return; }
    if (!normalizeForVerification(document.text).includes(normalizeForVerification(item.quote))) { blockedQuotes.push({ id, documentId: item.documentId, sourceId: document.id, quote: item.quote, reason: "The quote is not an exact substring of its own fetched source." }); return; }
    const column = item.category === "supporting_pain" ? "switching" : "friction";
    verifiedQuotes.push({ id, documentId: document.id, sourceId: document.id, quote: item.quote, column, rationale: item.rationale });
  });
  return { verifiedQuotes, blockedQuotes };
}
