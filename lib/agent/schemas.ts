import { z } from "zod";

export const auditFormSchema = z.object({
  product: z.string().trim().min(2).max(120),
  icp: z.string().trim().min(4).max(240),
  assumption: z.string().trim().min(20).max(600),
  action: z.string().trim().min(4).max(240),
});

export const triageSchema = z.enum(["valid", "wrong-icp", "ai-misread", "critical-risk"]);
export const decisionSchema = z.enum(["proceed", "pivot", "pause"]);

export const extractedQuoteSchema = z.object({
  quote: z.string().trim().min(1).max(500),
  documentId: z.string().min(1).max(120),
  category: z.enum(["counter_evidence", "friction_or_workaround", "supporting_pain"]),
  rationale: z.string().trim().min(1).max(280),
});

export const extractorResultSchema = z.object({
  quotes: z.array(extractedQuoteSchema).max(30),
  evidenceGaps: z.array(z.string().trim().min(1).max(240)).max(12),
});

export const synthesisResultSchema = z.object({
  positioningAngles: z.array(z.object({
    angle: z.string().trim().min(1).max(280),
    quoteIds: z.array(z.string().min(1)).max(8),
  })).max(8),
  momTestQuestions: z.array(z.object({
    id: z.string().min(1).max(30),
    question: z.string().trim().min(10).max(280),
    gap: z.string().trim().min(1).max(240),
  })).length(5),
});

export type ExtractorResult = z.infer<typeof extractorResultSchema>;
export type SynthesisResult = z.infer<typeof synthesisResultSchema>;
