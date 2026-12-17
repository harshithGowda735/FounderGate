import type { AuditForm, BlockedQuote, Source, VerifiedQuote } from "@/types/foundergate";
import type { LiveDocument } from "@/lib/agent/liveFetcher";

export type AuditSession = { auditId: string; form: AuditForm; sources: Source[]; documents: LiveDocument[]; verifiedQuotes: Array<VerifiedQuote & { category?: string }>; blockedQuotes: BlockedQuote[]; evidenceGaps: string[] };
const store = new Map<string, AuditSession>();
export function putAudit(session: AuditSession) { store.set(session.auditId, session); if (store.size > 100) store.delete(store.keys().next().value as string); }
export function getAudit(auditId: string) { return store.get(auditId); }
