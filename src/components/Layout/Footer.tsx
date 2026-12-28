"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { FaArrowRight, FaArrowUp } from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";
import api, { apiErrorMessage } from "@/service/api";
import { DEFAULT_SOCIALS, socialApi, type SOCIALS } from "@/service/socials";
import { buildSocialLinks } from "@/lib/socialLinks";
import { EASE_OUT_EXPO, WordReveal } from "@/components/motion/Reveal";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { name: "Home", href: "/" },
      { name: "About", href: "/#about" },
      { name: "Experience", href: "/#experience" },
      { name: "Skills", href: "/#skills" },
    ],
  },
  {
    title: "Work",
    links: [
      { name: "Projects", href: "/projects" },
      { name: "Blogs", href: "/blogs" },
      { name: "Contact", href: "/#contact" },
    ],
  },
];

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.6, delay, ease: EASE_OUT_EXPO },
});

/** Live local time in Narayanganj (Asia/Dhaka). Empty until mounted, so SSR and client agree. */
function useDhakaTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" });
    const tick = () => setTime(fmt.format(new Date()));
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 30_000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);
  return time;
}

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const [socials, setSocials] = useState<SOCIALS>(DEFAULT_SOCIALS);
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const socialLinks = buildSocialLinks(socials);
  const time = useDhakaTime();

  useEffect(() => {
    socialApi
      .getSocials()
      .then((data) => setSocials({ ...DEFAULT_SOCIALS, ...data }))
      .catch((err) => console.error("Error fetching social links:", err));
  }, []);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSending(true);
    try {
      const res = await api.post("/newsletter", { email: email.trim() });
      toast.success(res.data?.message || "You're subscribed.");
      setEmail("");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Could not subscribe. Please try again."));
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="relative overflow-hidden border-t border-border pt-20 pb-8">
      {/* Glow + faint grid */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 bottom-[-40%] h-[520px] w-[1000px] max-w-[180vw] -translate-x-1/2 rounded-[50%] opacity-90"
        style={{ background: "var(--glow)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.35] [mask-image:linear-gradient(to_bottom,transparent,black_40%,black_70%,transparent)]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1200px] space-y-16 px-4 sm:px-6 lg:px-8">
        {/* ---------- CTA band ---------- */}
        <div className="grid items-end gap-8 border-b border-border pb-16 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="space-y-5">
            <motion.span {...rise(0)} className="inline-flex items-center gap-2 rounded-full border border-border bg-soft px-3 py-1.5 text-xs text-muted-text">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-primary animate-ping-soft" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              Available for new projects
            </motion.span>
            <h2 className="max-w-3xl text-[clamp(2.25rem,5vw,4.25rem)] font-light leading-[1.05] tracking-[-0.03em] text-text">
              <WordReveal text="Have an idea? Let's" focus="build it." delay={0.05} />
            </h2>
          </div>
          <motion.div {...rise(0.2)} className="flex flex-wrap items-center gap-3">
            <Link href="/#contact" prefetch={false} className="btn-primary group h-12 px-6">
              Start a project
              <FaArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            {socials.email && (
              <a href={`mailto:${socials.email}`} className="btn-ghost h-12 px-5">
                Email me <FiArrowUpRight size={15} />
              </a>
            )}
          </motion.div>
        </div>

        {/* ---------- Main grid ---------- */}
        <div className="grid gap-12 lg:grid-cols-12">
          <motion.div {...rise(0)} className="space-y-6 lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-[15px] font-semibold text-primary-foreground shadow-[0_0_30px_-6px_rgba(198,244,50,0.6)]">
                R
              </span>
              <span className="leading-tight">
                <span className="block text-[15px] font-medium text-text">Rijoan Rashid Opar</span>
                <span className="block text-xs text-faint">Software Engineer</span>
              </span>
            </Link>
            <p className="max-w-xs text-[15px] leading-relaxed text-muted-text">
              Software Engineer building fast, reliable web and mobile products. Based in Narayanganj, Bangladesh.
            </p>
            {socialLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.key}
                    href={social.href}
                    target={social.key === "email" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={social.key}
                    className="group flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-soft text-muted-text transition-all duration-300 ease-out-expo hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <social.Icon size={16} />
                  </a>
                ))}
              </div>
            )}
          </motion.div>

          {COLUMNS.map((col, i) => (
            <motion.div key={col.title} {...rise(0.08 * (i + 1))} className="space-y-5 lg:col-span-2">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-faint">{col.title}</p>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      prefetch={false}
                      className="group inline-flex items-center gap-2 text-[15px] text-muted-text transition-colors hover:text-text"
                    >
                      <span className="h-px w-0 bg-primary transition-all duration-300 ease-out-expo group-hover:w-3" />
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}

          <motion.div {...rise(0.24)} className="lg:col-span-4">
            <div className="glass-card space-y-4 p-6">
              <div className="space-y-1.5">
                <p className="text-[15px] font-medium text-text">Newsletter</p>
                <p className="text-sm text-muted-text">New projects and articles, now and then. No spam.</p>
              </div>
              <form onSubmit={subscribe} className="flex gap-2">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="input h-11 py-0"
                />
                <button type="submit" disabled={sending} aria-label="Subscribe" className="btn-primary h-11 w-11 shrink-0 px-0">
                  {sending ? (
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                  ) : (
                    <FaArrowRight size={13} />
                  )}
                </button>
              </form>
              <div className="flex items-center justify-between border-t border-border pt-4 text-xs text-faint">
                <span>Narayanganj, BD</span>
                <span className="tabular-nums">{time ? `${time} local time` : "GMT+6"}</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ---------- Wordmark ---------- */}
        <motion.p
          aria-hidden
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.2, ease: EASE_OUT_EXPO }}
          className="select-none bg-gradient-to-b from-white/[0.14] to-white/0 bg-clip-text text-center text-[clamp(3.5rem,15vw,12.5rem)] font-light leading-[0.85] tracking-[-0.05em] text-transparent"
        >
          RIJOAN
        </motion.p>

        {/* ---------- Bottom bar ---------- */}
        <div className="flex flex-col items-center justify-between gap-4 border-t border-border pt-6 text-xs text-faint sm:flex-row">
          <p>© {currentYear} Rijoan Rashid Opar. All rights reserved.</p>
          <p className="flex items-center gap-2">
            Designed & built with Next.js <span className="text-accent-text">✦</span>
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="group inline-flex items-center gap-2 rounded-full border border-border px-3.5 py-2 text-muted-text transition-colors hover:border-primary/50 hover:text-text"
          >
            Back to top
            <FaArrowUp size={10} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
