"use client";

import { motion } from "framer-motion";
import { EASE_OUT_EXPO } from "@/components/motion/Reveal";

/**
 * Page transition: templates remount on every navigation, so each public page
 * fades and rises in. (Reduced motion is handled by MotionProvider.)
 */
export default function PublicTemplate({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}
