import type { AuditForm } from "@/types/foundergate";

export type PlannedQuery = { intent: "pain" | "workaround" | "switching" | "pricing"; query: string };

const compact = (value: string) => value.replace(/[^a-zA-Z0-9\s-]/g, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 8).join(" ");

export function planQueries(form: AuditForm): PlannedQuery[] {
  const product = compact(form.product);
  const icp = compact(form.icp);
  return [
    { intent: "pain", query: `${icp} ${product} pain` },
    { intent: "workaround", query: `${icp} manual workaround` },
    { intent: "switching", query: `${icp} switching friction` },
    { intent: "pricing", query: `${icp} pricing objection` },
  ];
}

export function planWidenedQueries(form: AuditForm): PlannedQuery[] {
  const icp = compact(form.icp).split(" ").slice(0, 4).join(" ");
  return [
    { intent: "pain", query: `${icp} pain` },
    { intent: "workaround", query: `${icp} workaround` },
  ];
}
