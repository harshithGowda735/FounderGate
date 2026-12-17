import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { VerifiedQuote } from "@/types/foundergate";

let ephemeralSecret: string | undefined;

function secret() {
  const value = process.env.RECEIPT_SECRET?.trim();
  if (value) return value;
  if (process.env.NODE_ENV === "production") {
    throw new Error("RECEIPT_SECRET is not configured.");
  }
  if (!ephemeralSecret) {
    ephemeralSecret = randomBytes(32).toString("hex");
  }
  return ephemeralSecret;
}
function payload(quote: Pick<VerifiedQuote, "id" | "documentId" | "sourceId" | "quote">, auditId: string) { return JSON.stringify({ auditId, id: quote.id, documentId: quote.documentId, sourceId: quote.sourceId, quote: quote.quote }); }
export function signQuote(auditId: string, quote: Pick<VerifiedQuote, "id" | "documentId" | "sourceId" | "quote">) { return createHmac("sha256", secret()).update(payload(quote, auditId)).digest("hex"); }
export function verifyQuoteSignature(auditId: string, quote: Pick<VerifiedQuote, "id" | "documentId" | "sourceId" | "quote">, signature: string) { const expected = signQuote(auditId, quote); return expected.length === signature.length && timingSafeEqual(Buffer.from(expected), Buffer.from(signature)); }
