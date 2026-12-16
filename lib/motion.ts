import type { Transition, Variants } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1] as const;
export const motionDuration = 0.7;
export const stagger = 0.1;
export const baseTransition: Transition = { duration: motionDuration, ease };
export const fadeUp: Variants = { hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0, transition: baseTransition } };
export const staggerChildren: Variants = { hidden: {}, show: { transition: { staggerChildren: stagger } } };
export const routeTransition: Variants = { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0, transition: baseTransition }, exit: { opacity: 0, y: -8, transition: { duration: .35, ease } } };
