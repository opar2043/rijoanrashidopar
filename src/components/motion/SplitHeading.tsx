"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FiArrowUpRight } from "react-icons/fi";
import { EASE_OUT_EXPO, WordReveal } from "./Reveal";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay, ease: EASE_OUT_EXPO },
});

/**
 * Editorial section header used on the home page: eyebrow + large title on the
 * left; description, an optional stat and a compact link on the right; a lime
 * hairline draws in underneath.
 */
export default function SplitHeading({
  eyebrow,
  title,
  focus,
  description,
  stat,
  action,
}: {
  eyebrow: string;
  title: string;
  focus?: string;
  description?: string;
  stat?: { value: number | string; label: string };
  action?: { href: string; label: string };
}) {
  return (
    <div className="relative">
      <div className="grid items-end gap-8 pb-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-6">
          <motion.div {...rise(0)} className="flex items-center gap-3">
            <span className="eyebrow-pill">{eyebrow}</span>
            <span className="hidden h-px w-16 bg-gradient-to-r from-primary/60 to-transparent sm:block" />
          </motion.div>
          <h2 className="text-[clamp(2.25rem,4.6vw,3.75rem)] font-light leading-[1.05] tracking-[-0.03em] text-text">
            <WordReveal text={title} focus={focus} delay={0.05} />
          </h2>
        </div>

        <div className="space-y-6 lg:pb-2">
          {description && (
            <motion.p {...rise(0.15)} className="max-w-md text-[17px] leading-relaxed text-muted-text">
              {description}
            </motion.p>
          )}
          <motion.div {...rise(0.25)} className="flex flex-wrap items-center gap-x-8 gap-y-4">
            {stat && (
              <div className="flex items-baseline gap-2.5">
                <span className="text-3xl font-light tabular-nums tracking-[-0.02em] text-text">{stat.value}</span>
                <span className="text-xs text-faint">{stat.label}</span>
              </div>
            )}
            {action && (
              <Link
                href={action.href}
                prefetch={false}
                className="group inline-flex h-9 items-center gap-1.5 rounded-full border border-border-strong bg-soft pl-4 pr-1.5 text-[13px] text-text transition-colors duration-300 hover:border-primary/60"
              >
                {action.label}
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground transition-transform duration-300 ease-out-expo group-hover:rotate-45">
                  <FiArrowUpRight size={13} />
                </span>
              </Link>
            )}
          </motion.div>
        </div>
      </div>
      <motion.span
        aria-hidden
        initial={{ scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1.2, delay: 0.2, ease: EASE_OUT_EXPO }}
        className="absolute inset-x-0 bottom-0 h-px origin-left bg-gradient-to-r from-primary/60 via-border-strong to-transparent"
      />
    </div>
  );
}
