"use client";
import { motion } from "framer-motion";
import { routeTransition } from "@/lib/motion";

export default function Template({ children }: { children: React.ReactNode }) {
  return <motion.div initial="initial" animate="animate" exit="exit" variants={routeTransition} className="min-h-screen">{children}</motion.div>;
}
