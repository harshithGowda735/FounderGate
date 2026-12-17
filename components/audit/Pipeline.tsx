"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Scan, X } from "@/components/icons";
import { baseTransition } from "@/lib/motion";
import type { AuditEvent, AuditForm, BlockedQuote, Source, SourceResult, TransparencyLedger, VerifiedQuote } from "@/types/foundergate";

type AuditResult = { auditId: string; sources: Source[]; sourceResults: SourceResult[]; verifiedQuotes: VerifiedQuote[]; blockedQuotes: BlockedQuote[]; evidenceGaps: string[]; transparency?: TransparencyLedger };
type Props = { form: AuditForm; onComplete: (result: AuditResult) => void; onFailure: (message: string, transparency?: TransparencyLedger) => void; onCancel: () => void };
const labels = ["Query planning", "Public forum & review fetch", "Skeptic extraction", "Substring quote verification"];

function mergeResults(current: SourceResult[], next: SourceResult) { return [...current.filter((item) => item.source !== next.source), next]; }

export function Pipeline({ form, onComplete, onFailure, onCancel }: Props) {
  const abortRef = useRef<AbortController | null>(null);
  const [states, setStates] = useState<("waiting" | "running" | "done")[]>(labels.map(() => "waiting"));
  const [message, setMessage] = useState("Starting the server audit.");
  const [sourceResults, setSourceResults] = useState<SourceResult[]>([]);
  const [cancelled, setCancelled] = useState(false);
  const [widened, setWidened] = useState(false);

  useEffect(() => {
    const controller = new AbortController(); abortRef.current = controller; let buffer = "";
    const run = async () => {
      try {
        const response = await fetch("/api/audit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ form }), signal: controller.signal });
        if (!response.ok) throw new Error((await response.text()) || `Audit request failed (${response.status}).`);
        if (!response.body) throw new Error("The audit stream was empty.");
        const reader = response.body.getReader(); const decoder = new TextDecoder();
        while (true) {
          const { value, done } = await reader.read(); if (done) break;
          buffer += decoder.decode(value, { stream: true }); const lines = buffer.split("\n"); buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const event = JSON.parse(line) as AuditEvent; setMessage(event.message);
            if (event.sourceResult) setSourceResults((current) => mergeResults(current, event.sourceResult!)); else if (event.sourceResults) setSourceResults(event.sourceResults);
            if (event.widenedRound) setWidened(true);
            const index = ({ planning: 0, fetching: 1, extracting: 2, verifying: 3 } as Record<string, number>)[event.type];
            if (index !== undefined) setStates((current) => current.map((state, item) => item < index ? "done" : item === index ? "running" : state));
            if (event.type === "done" && event.auditId) { setStates(labels.map(() => "done")); onComplete({ auditId: event.auditId, sources: event.sources ?? [], sourceResults: event.sourceResults ?? [], verifiedQuotes: event.verifiedQuotes ?? [], blockedQuotes: event.blockedQuotes ?? [], evidenceGaps: event.evidenceGaps ?? [], transparency: event.transparency }); }
            if (event.type === "error") onFailure(event.message, event.transparency);
          }
        }
      } catch (error) { if (controller.signal.aborted) setCancelled(true); else onFailure(error instanceof Error ? error.message : "Audit failed."); }
    };
    void run(); return () => controller.abort();
  }, [form, onComplete, onFailure]);

  const cancel = () => { abortRef.current?.abort(); setCancelled(true); onCancel(); };
  return <motion.section initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={baseTransition} className="audit-card pipeline-card"><div className="mb-8 flex items-center justify-between gap-4"><div><div className="eyebrow">Agent pipeline / live public sources</div><h2 className="mt-3 font-display text-[32px] leading-none tracking-[-.04em]">Building your evidence map</h2></div><div className="flex items-center gap-3 text-[13px] text-teal-700">{cancelled ? "cancelled" : <><Scan size={17} /> live</>} {!cancelled && <button type="button" className="quiet-button" onClick={cancel}><X size={14} />Cancel</button>}</div></div><div className="timeline">{labels.map((label, i) => <motion.div key={label} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ ...baseTransition, delay: i * .1 }} className="timeline-step"><div className={`pipeline-icon ${i === 3 ? "emerald" : i === 2 ? "amber" : "slate"} ${states[i] === "running" ? "is-running" : ""}`}>{states[i] === "running" ? <span className="pipeline-spinner" /> : states[i] === "done" ? <span className="pipeline-done">✓</span> : <span className="pipeline-wait" />}</div><div className="timeline-copy"><div className="text-[16px] font-medium">{label}</div><div className="mt-1 text-[14px] text-zinc-500">{i === 0 ? "short adversarial queries" : i === 1 ? "Hacker News and Stack Exchange" : i === 2 ? "buyer advocate only" : "exact source substring"}</div></div><div className={`timeline-status ${states[i]}`}>{states[i]}</div></motion.div>)}</div><p className="pipeline-note">{message}</p>{widened && <div className="pipeline-note">Widened round used once because fewer than five unique documents were found.</div>}{sourceResults.length > 0 && <div className="source-status-list">{sourceResults.map((item) => <div key={item.source} className="source-status-row"><span>{item.source}</span><span className={`source-status ${item.status}`}>{item.status} · {item.documents}</span></div>)}</div>}</motion.section>;
}
