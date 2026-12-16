"use client";
import { motion } from "framer-motion";
import { ArrowRight, Check, Scale, Scan, Shield } from "@/components/icons";

const stages = [
  { n: "01", icon: Scan, title: "Live adversarial scan", copy: "Listen for what buyers actually say." },
  { n: "02", icon: Scale, title: "Human judgment gate", copy: "You decide what counts as evidence." },
  { n: "03", icon: Shield, title: "Grounded decision receipt", copy: "Leave with a defensible next move." },
];

export function WorkflowCard() {
  return <div className="relative mt-12 rounded-[2px] border border-[#e6e4dd] bg-white p-5 shadow-[0_20px_70px_rgba(44,42,35,0.06)] sm:p-7">
    <div className="mb-7 flex items-center justify-between border-b border-[#eceae4] pb-4"><span className="eyebrow">The evidence loop</span><span className="flex items-center gap-2 text-[11px] text-zinc-400"><span className="live-dot" />ready to scan</span></div>
    <div className="grid gap-3 md:grid-cols-3">
      {stages.map((stage, i) => { const Icon = stage.icon; return <motion.div key={stage.n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .12 }} className="relative border border-[#e6e4dd] bg-[#fcfbf8] p-5">
        <div className="mb-12 flex items-start justify-between"><span className="font-mono text-[10px] text-zinc-400">{stage.n}</span><Icon size={20} className="text-teal-700" /></div><h3 className="mb-2 text-[14px] font-medium tracking-[-0.02em]">{stage.title}</h3><p className="max-w-[190px] text-[12px] leading-5 text-zinc-500">{stage.copy}</p>
        {i < 2 && <div className="workflow-connector hidden md:block"><ArrowRight size={15} /></div>}
      </motion.div>; })}
    </div>
    <div className="mt-5 grid grid-cols-3 divide-x divide-[#e6e4dd] border-y border-[#e6e4dd] py-4">
      {[['0', 'hallucinated quotes'], ['100%', 'free-tier runtime'], ['1', 'human veto']].map(([value, label]) => <div key={label} className="px-3 first:pl-0 last:pr-0 sm:px-5"><div className="text-[19px] font-medium tracking-[-0.04em]">{value}</div><div className="mt-1 text-[10px] uppercase tracking-[.12em] text-zinc-400">{label}</div></div>)}
    </div>
    <div className="mt-4 flex items-center gap-2 text-[11px] text-teal-700"><Check size={15} />Every claim is traceable to a public source.</div>
  </div>;
}
