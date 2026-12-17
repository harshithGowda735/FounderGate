import type { AuditForm } from "@/types/foundergate";

export type PlannedQuery = { intent: "pain" | "workaround" | "switching" | "pricing"; query: string };

const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "but", "by", "for", "from", "has", "have",
  "hours", "hrs", "in", "into", "is", "it", "lose", "mo", "month", "more", "most", "of",
  "on", "or", "our", "pay", "paying", "people", "per", "small", "team", "teams", "that",
  "the", "their", "them", "they", "this", "to", "using", "want", "waste", "week", "who",
  "will", "with", "would", "year", "early", "stage", "early-stage", "automated", "bot",
  "tool", "tools", "software", "platform", "app", "solution", "workflow",
]);

const extractKeywords = (value: string, limit: number) =>
  value
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length >= 3 && !/^\d+$/.test(word) && !STOP_WORDS.has(word.toLowerCase()))
    .slice(0, limit)
    .join(" ");

export function planQueries(form: AuditForm): PlannedQuery[] {
  const domain = extractKeywords(form.assumption, 4) || extractKeywords(form.icp, 4) || form.product;
  const shortDomain = extractKeywords(form.assumption, 3) || extractKeywords(form.icp, 3) || form.product;
  const icp = extractKeywords(form.icp, 3);
  return [
    { intent: "pain", query: `${domain} pain` },
    { intent: "workaround", query: `${shortDomain} manual workaround` },
    { intent: "switching", query: `${shortDomain} switching friction` },
    { intent: "pricing", query: `${icp ? `${icp} ` : ""}${shortDomain} pricing` },
  ];
}

export function planWidenedQueries(form: AuditForm): PlannedQuery[] {
  const shortDomain = extractKeywords(form.assumption, 3) || extractKeywords(form.icp, 3) || form.product;
  return [
    { intent: "pain", query: `${shortDomain} pain` },
    { intent: "workaround", query: `${shortDomain} workaround` },
  ];
}
