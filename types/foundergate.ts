export type AuditForm = {
  product: string;
  icp: string;
  assumption: string;
  action: string;
};

export type PipelineStage = {
  label: string;
  detail: string;
  tone: "emerald" | "amber" | "slate";
};
