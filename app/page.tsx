"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { staggerChildren, fadeUp, ease } from "@/lib/motion";
import { ArrowRight } from "@/components/icons";
import { Header } from "@/components/ui/Header";
import { HeroDemo } from "@/components/ui/HeroDemo";
import { ScrollStory } from "@/components/ui/ScrollStory";
import { TrustSection } from "@/components/ui/TrustSection";
import { Footer } from "@/components/ui/Footer";

export default function Home() {
  return <main className="min-h-screen overflow-hidden"><Header /><section className="mx-auto max-w-[1200px] px-5 pb-24 pt-36 sm:pt-44 lg:px-0 lg:pb-32"><motion.div initial="hidden" animate="show" variants={staggerChildren} className="mx-auto max-w-[900px] text-center"><motion.div variants={fadeUp} className="eyebrow mb-8 text-[#0f766e]">Evidence before momentum</motion.div><div className="headline-mask"><motion.h1 variants={fadeUp} className="display-heading"><span className="headline-line">Pressure-test</span> <span className="headline-line"><em className="story-underline">the story.</em></span></motion.h1></div><motion.p variants={fadeUp} className="mx-auto mt-8 max-w-[650px] text-[18px] leading-7 text-[#4a4850]">Stress-test startup assumptions against live buyer friction before spending a cent.</motion.p><motion.div variants={fadeUp} className="mt-9 flex flex-wrap items-center justify-center gap-5"><Link href="/audit" className="button-primary">Get started <ArrowRight size={16} /></Link><a href="#sample-receipt" className="text-link">See a sample receipt <ArrowRight size={15} /></a></motion.div></motion.div><motion.div id="sample-receipt" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .5, duration: .7, ease }} className="mt-20"><HeroDemo /></motion.div></section><ScrollStory /><TrustSection /><section className="closing-cta"><div className="eyebrow text-[#0f766e]">Your next move, made clearer</div><h2 className="section-heading mt-6">Bring the hunch.<br /><em>Leave with a test.</em></h2><Link href="/audit" className="button-primary mt-9">Start a new audit <ArrowRight size={16} /></Link></section><Footer /></main>;
}
