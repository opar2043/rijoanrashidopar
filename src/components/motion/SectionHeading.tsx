"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { EASE_OUT_EXPO, WordReveal } from "./Reveal";

/**
 * Section header per design.md §3: a centered "✦ Label" pill, a large
 * light-weight heading with one italic lime focal phrase, optional muted
 * description and an action (shown under the text when centered).
 */
export default function SectionHeading({
  eyebrow,
  title,
  focus,
  description,
  action,
  align = "center",
  as = "h2",
  className,
}: {
  eyebrow: string;
  title: string;
  focus?: string;
  description?: string;
  action?: React.ReactNode;
  align?: "left" | "center";
  as?: "h1" | "h2";
  className?: string;
}) {
  const Tag = as;
  const center = align === "center";
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6, delay, ease: EASE_OUT_EXPO },
  });

  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        center ? "items-center text-center" : "md:flex-row md:items-end md:justify-between",
        className
      )}
    >
      <div className={cn("max-w-3xl space-y-5", center && "mx-auto flex flex-col items-center")}>
        <motion.span {...rise(0)} className="eyebrow-pill">
          {eyebrow}
        </motion.span>
        <Tag className="text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.15] tracking-[-0.02em] text-text">
          <WordReveal text={title} focus={focus} delay={0.05} />
        </Tag>
        {description && (
          <motion.p {...rise(0.2)} className={cn("text-[17px] leading-relaxed text-muted-text", center && "max-w-2xl")}>
            {description}
          </motion.p>
        )}
      </div>
      {action && (
        <motion.div {...rise(0.28)} className="shrink-0">
          {action}
        </motion.div>
      )}
    </div>
  );
}
