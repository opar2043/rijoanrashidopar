"use client";

import { MotionConfig, motion, useScroll, useSpring } from "framer-motion";

/** Honors prefers-reduced-motion for every framer-motion animation (design.md §7). */
export default function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Thin lime bar along the top edge showing how far the page is scrolled. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[120] h-[2px] origin-left bg-primary shadow-[0_0_12px_rgba(198,244,50,0.6)]"
    />
  );
}
