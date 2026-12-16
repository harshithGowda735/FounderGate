import { Header } from "@/components/ui/Header";
import { AuditWorkspace } from "@/components/audit/AuditWorkspace";

export default function AuditPage() { return <main className="min-h-screen"><Header audit /><section className="mx-auto max-w-[1200px] px-5 pb-24 pt-36 lg:px-0 lg:pt-44"><div className="mb-14 max-w-[680px]"><div className="eyebrow mb-5 text-[#0f766e]">New audit / founder intake</div><h1 className="display-heading">Turn a hunch<br /><em>into a test.</em></h1><p className="mt-7 max-w-[520px] text-[18px] leading-7 text-[#4a4850]">Give the assumption a shape. FounderGate will help you find out where it bends.</p></div><AuditWorkspace /></section></main>; }
