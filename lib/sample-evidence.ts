import type { Evidence, Source } from "@/types/foundergate";

export const sampleSources: Source[] = [
  { id: "src-agency-forum", title: "r/agencies / accounts receivable thread", url: "https://example.com/foundergate/agencies-ar", fetchedAt: "2026-12-17T08:42:00Z", text: "Invoices are the part of my week I keep putting off. We lose hours every month chasing replies, but our process is too personal to hand over blindly." },
  { id: "src-ops-review", title: "G2 / agency operations review", url: "https://example.com/foundergate/agency-ops", fetchedAt: "2026-12-17T08:36:00Z", text: "Reminder tools need to feel personal, not robotic. The switching pain is mostly the effort of importing client context and templates." },
  { id: "src-indie-thread", title: "Indie Hackers / studio operations", url: "https://example.com/foundergate/studio-ops", fetchedAt: "2026-12-17T08:18:00Z", text: "The work is not hard. Remembering to do it is. We already tried a spreadsheet and a generic CRM, but neither owner trusts the follow-up." },
  { id: "src-smallbiz-review", title: "Capterra / small business billing", url: "https://example.com/foundergate/billing-review", fetchedAt: "2026-12-17T07:55:00Z", text: "Our clients pay late when the reminder arrives with no context. We need a clear history before we consider replacing the current workflow." },
  { id: "src-founder-note", title: "Founder forum / agency finance note", url: "https://example.com/foundergate/finance-note", fetchedAt: "2026-12-17T07:31:00Z", text: "A new tool would have to fit around our existing invoice system. We will switch if the setup is lighter than one afternoon and the team can audit every send." },
];

export const sampleEvidence: Evidence[] = [
  { id: "ev-f1", sourceId: "src-agency-forum", column: "friction", quote: "Invoices are the part of my week I keep putting off.", rationale: "Late-invoice follow-up is described as recurring owner friction.", triage: null },
  { id: "ev-f2", sourceId: "src-ops-review", column: "friction", quote: "Reminder tools need to feel personal, not robotic.", rationale: "The buyer names tone and context as a requirement for reminders.", triage: null },
  { id: "ev-f3", sourceId: "src-indie-thread", column: "friction", quote: "The work is not hard. Remembering to do it is.", rationale: "The operational pain is consistency, not task complexity.", triage: null },
  { id: "ev-f4", sourceId: "src-smallbiz-review", column: "friction", quote: "Our clients pay late when the reminder arrives with no context.", rationale: "Payment delay is connected to the quality of the follow-up context.", triage: null },
  { id: "ev-f5", sourceId: "src-founder-note", column: "friction", quote: "Teams spend ten hours every month on reminders.", rationale: "This quantitative claim is not present in the captured source.", triage: null },
  { id: "ev-s1", sourceId: "src-agency-forum", column: "switching", quote: "our process is too personal to hand over blindly.", rationale: "Existing workflows carry relationship context that a new tool must preserve.", triage: null },
  { id: "ev-s2", sourceId: "src-ops-review", column: "switching", quote: "The switching pain is mostly the effort of importing client context and templates.", rationale: "Migration effort is explicitly named as a switching barrier.", triage: null },
  { id: "ev-s3", sourceId: "src-indie-thread", column: "switching", quote: "We already tried a spreadsheet and a generic CRM, but neither owner trusts the follow-up.", rationale: "Prior tools create skepticism, not just an unmet feature need.", triage: null },
  { id: "ev-s4", sourceId: "src-smallbiz-review", column: "switching", quote: "We need a clear history before we consider replacing the current workflow.", rationale: "Auditability is a prerequisite to changing the existing system.", triage: null },
  { id: "ev-s5", sourceId: "src-founder-note", column: "switching", quote: "Teams will switch immediately for a $49 monthly tool.", rationale: "This willingness-to-switch claim is not present in the captured source.", triage: null },
];

export const sampleBlockedClaims = [sampleEvidence[4], sampleEvidence[9]];
