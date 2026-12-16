"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, ArrowUpRight, Receipt, Scan } from "@/components/icons";
import { Logo } from "@/components/ui/Logo";

export function Header({ audit = false }: { audit?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 40); window.addEventListener("scroll", onScroll, { passive: true }); return () => window.removeEventListener("scroll", onScroll); }, []);
  return <header className={`floating-nav ${scrolled ? "floating-nav-solid" : ""}`}>
    <motion.div initial={{ opacity: 0, y: -24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .7, ease: [0.22, 1, 0.36, 1] }} className="flex w-full items-center justify-between">
    <Link href="/"><Logo /></Link>
    <nav className="hidden items-center gap-7 text-[13px] text-zinc-500 md:flex">
      <a href="#how-it-works" className="nav-link"><Activity size={15} />How it works</a>
      <Link href="/audit" className={`nav-link ${audit ? "text-zinc-900" : ""}`}><Scan size={15} />New audit</Link>
      <span className="nav-link"><Receipt size={15} />Receipts</span>
    </nav>
    <Link href="/audit" className="button-small hidden sm:inline-flex">Get started <ArrowUpRight size={14} /></Link>
    </motion.div>
  </header>;
}
