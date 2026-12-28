"use client";

import { motion, type HTMLMotionProps, type Variants } from "framer-motion";

/** design.md §7: the one easing curve used everywhere. */
export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16, filter: "blur(6px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.6, ease: EASE_OUT_EXPO },
  },
};

type RevealProps = HTMLMotionProps<"div"> & {
  delay?: number;
  /** Distance to travel up, in px (default 16). */
  y?: number;
};

/** Scroll fade-up: opacity 0→1, translateY 16px→0, 600ms ease-out-expo. Runs once. */
export function Reveal({ delay = 0, y = 16, children, ...rest }: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT_EXPO }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

type StaggerProps = HTMLMotionProps<"div"> & {
  /** Seconds between children (default 0.08). */
  stagger?: number;
  delay?: number;
};

/** Parent that reveals its <StaggerItem> children one after another. */
export function Stagger({ stagger = 0.08, delay = 0, children, ...rest }: StaggerProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: stagger, delayChildren: delay } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, ...rest }: HTMLMotionProps<"div">) {
  return (
    <motion.div variants={fadeUp} {...rest}>
      {children}
    </motion.div>
  );
}

/**
 * Splits text into words that rise in one after another.
 * Wrap the focal phrase in `focus` to get the italic lime treatment.
 */
export function WordReveal({
  text,
  focus,
  className,
  delay = 0,
  animateOnMount = false,
}: {
  text: string;
  focus?: string;
  className?: string;
  delay?: number;
  /** Hero headlines play on load instead of on scroll. */
  animateOnMount?: boolean;
}) {
  const words = text.split(" ");
  const focusWords = focus ? focus.split(" ") : [];
  const all = [...words.map((w) => ({ w, f: false })), ...focusWords.map((w) => ({ w, f: true }))];

  const trigger = animateOnMount
    ? { initial: "hidden", animate: "show" }
    : { initial: "hidden", whileInView: "show", viewport: { once: true, margin: "-60px" } };

  return (
    <motion.span
      {...trigger}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: delay } } }}
      className={className}
      aria-label={focus ? `${text} ${focus}` : text}
    >
      {all.map(({ w, f }, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className={f ? "inline-block italic text-accent-gradient pr-[0.08em]" : "inline-block"}
            variants={{
              hidden: { y: "110%", opacity: 0 },
              show: { y: "0%", opacity: 1, transition: { duration: 0.8, ease: EASE_OUT_EXPO } },
            }}
          >
            {w}
          </motion.span>
          {i < all.length - 1 && "\u00A0"}
        </span>
      ))}
    </motion.span>
  );
}
