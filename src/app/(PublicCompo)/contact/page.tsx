"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaAppStoreIos, FaCheck, FaCopy, FaLaptopCode, FaMapMarkerAlt, FaPaperPlane } from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";
import { SiFramer, SiMongodb, SiNextdotjs, SiNodedotjs, SiReact, SiTailwindcss, SiTypescript } from "react-icons/si";
import type { IconType } from "react-icons";
import { toast } from "sonner";
import SectionHeading from "@/components/motion/SectionHeading";
import SpotlightCard from "@/components/motion/SpotlightCard";
import { EASE_OUT_EXPO, Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import { DEFAULT_SOCIALS, socialApi, type SOCIALS } from "@/service/socials";
import { SOCIAL_CONFIG } from "@/lib/socialLinks";
import { cn } from "@/lib/utils";

const PROJECT_TYPES = ["Web development", "App development", "E-commerce", "SaaS / dashboard", "Something else"];
const MESSAGE_MAX = 2000;

const PROCESS = [
  { title: "Share your idea", text: "Tell me about your goals, timeline and budget." },
  { title: "Plan the build", text: "I propose the scope, tech stack and milestones." },
  { title: "Build & launch", text: "Regular updates until your product is live." },
];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const SERVICES: { title: string; icon: IconType; items: string[]; stackLabel: string; stack: { icon: IconType; name: string }[] }[] = [
  {
    title: "Web development service",
    icon: FaLaptopCode,
    items: ["Responsive Website Development", "Enterprise Web Applications", "E-commerce Solution Deployment", "High-performance Architecture"],
    stackLabel: "Integrated Tech Stack",
    stack: [
      { icon: SiReact, name: "React" },
      { icon: SiNextdotjs, name: "Next.js" },
      { icon: SiTailwindcss, name: "Tailwind CSS" },
      { icon: SiNodedotjs, name: "Node.js" },
      { icon: SiMongodb, name: "MongoDB" },
    ],
  },
  {
    title: "App development service",
    icon: FaAppStoreIos,
    items: ["Cross-platform App Development", "High Performance App Tools", "iOS & Android Integration", "Modern Mobile UI/UX Design"],
    stackLabel: "Development Ecosystem",
    stack: [
      { icon: SiReact, name: "React Native" },
      { icon: SiTypescript, name: "TypeScript" },
      { icon: SiFramer, name: "Framer Motion" },
      { icon: SiMongodb, name: "MongoDB" },
    ],
  },
];

type Values = { name: string; email: string; type: string; message: string; botcheck: boolean };
type Errors = Partial<Record<"name" | "email" | "message", string>>;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email";
  if (v.message.trim().length < 10) e.message = "Tell me a little more (at least 10 characters)";
  return e;
}

const ContactPage = () => {
  const [socials, setSocials] = useState<SOCIALS>(DEFAULT_SOCIALS);
  const [values, setValues] = useState<Values>({ name: "", email: "", type: "", message: "", botcheck: false });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Errors, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    socialApi.getSocials().then(setSocials).catch(() => {});
  }, []);

  const set = <K extends keyof Values>(key: K, value: Values[K]) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (key in touched) setErrors(validate(next));
  };
  const blur = (key: keyof Errors) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validate(values));
  };

  const copyEmail = async () => {
    if (!socials.email) return;
    try {
      await navigator.clipboard.writeText(socials.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy. Please copy it manually.");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    setTouched({ name: true, email: true, message: true });
    if (Object.keys(found).length) return;
    if (values.botcheck) return; // honeypot: bots tick hidden boxes

    setStatus("sending");
    const formData = new FormData();
    formData.append("access_key", process.env.NEXT_PUBLIC_WEB_FORM || "de8473ac-47a9-419a-917a-1021807f0439");
    formData.append("from_name", "Rijoan Rashid Opar - Portfolio");
    formData.append("subject", `New contact message from ${values.name.trim()}`);
    formData.append("name", values.name.trim());
    formData.append("email", values.email.trim());
    if (values.type) formData.append("project_type", values.type);
    formData.append("message", values.message.trim());

    try {
      const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: formData });
      const data = await response.json();
      if (!data.success) throw new Error(data.message);
      setStatus("sent");
      setValues({ name: "", email: "", type: "", message: "", botcheck: false });
      setTouched({});
      setErrors({});
    } catch {
      setStatus("idle");
      toast.error("Your message could not be sent. Please try again, or email me directly.");
    }
  };

  const channels = (["email", "whatsapp", "linkedin", "github"] as const)
    .map((key) => {
      const value = socials[key]?.trim();
      if (!value) return null;
      const config = SOCIAL_CONFIG[key];
      const href = config.href ? config.href(value) : value;
      const label = { email: "Email", whatsapp: "WhatsApp", linkedin: "LinkedIn", github: "GitHub" }[key];
      const detail = key === "email" ? value : key === "whatsapp" ? "Chat with me" : value.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
      return { key, href, label, detail, Icon: config.Icon };
    })
    .filter(Boolean) as { key: string; href: string; label: string; detail: string; Icon: SOCIAL_ICON }[];

  return (
    <section id="contact" className="py-24 w-full max-w-[1200px] mx-auto border-t border-border">
      <div className="px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Get in touch"
          title="Let's build something"
          focus="together"
          description="Feel free to reach out for collaborations, opportunities, or just a friendly hello."
          className="mb-14"
        />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          {/* ---------- Left: channels + services ---------- */}
          <div className="space-y-6">
            <Stagger className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {channels.map(({ key, href, label, detail, Icon }) => (
                <StaggerItem key={key}>
                  <SpotlightCard className="glass-card group flex items-center gap-4 p-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-soft text-accent-text">
                      <Icon size={17} />
                    </span>
                    <a
                      href={href}
                      target={key === "email" ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      className="min-w-0 flex-1 after:absolute after:inset-0 after:content-['']"
                    >
                      <span className="block text-xs text-faint">{label}</span>
                      <span className="block truncate text-[15px] text-text">{detail}</span>
                    </a>
                    {key === "email" ? (
                      <button
                        type="button"
                        onClick={copyEmail}
                        aria-label="Copy email address"
                        className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-text transition-colors hover:border-primary/50 hover:text-primary"
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={copied ? "done" : "copy"}
                            initial={{ scale: 0.6, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.6, opacity: 0 }}
                            transition={{ duration: 0.18 }}
                          >
                            {copied ? <FaCheck size={11} className="text-primary" /> : <FaCopy size={11} />}
                          </motion.span>
                        </AnimatePresence>
                      </button>
                    ) : (
                      <FiArrowUpRight size={16} className="shrink-0 text-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                    )}
                  </SpotlightCard>
                </StaggerItem>
              ))}
            </Stagger>

            <Reveal>
              <div className="glass-card space-y-6 p-6">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[17px] font-medium tracking-[-0.015em] text-text">How we&apos;ll work</p>
                  <span className="pill">3 steps</span>
                </div>
                <ol className="relative space-y-5">
                  <span aria-hidden className="absolute bottom-3 left-[15px] top-3 w-px bg-gradient-to-b from-primary/50 via-border to-transparent" />
                  {PROCESS.map((step, i) => (
                    <li key={step.title} className="relative flex gap-4">
                      <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-strong bg-elevated text-xs font-medium tabular-nums text-accent-text">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="space-y-1 pt-1">
                        <p className="text-[15px] text-text">{step.title}</p>
                        <p className="text-sm leading-relaxed text-muted-text">{step.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="flex items-center gap-3 border-t border-border pt-5 text-sm text-muted-text">
                  <FaMapMarkerAlt size={13} className="shrink-0 text-accent-text" />
                  Narayanganj, Bangladesh · remote worldwide
                </div>
              </div>
            </Reveal>
          </div>

          {/* ---------- Right: form card ---------- */}
          <Reveal className="relative">
            <div className="group/form relative h-full overflow-hidden rounded-2xl border border-border bg-elevated bg-[image:var(--card-shimmer)] p-6 transition-[border-color,box-shadow] duration-500 focus-within:border-primary/40 focus-within:shadow-[0_0_60px_-20px_rgba(198,244,50,0.35)] md:p-8">
              <div
                aria-hidden
                className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full opacity-60 blur-3xl transition-opacity duration-500 group-focus-within/form:opacity-100"
                style={{ background: "var(--glow)" }}
              />

              <AnimatePresence mode="wait" initial={false}>
                {status === "sent" ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, scale: 0.97 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.97 }}
                    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                    className="relative flex min-h-[520px] flex-col items-center justify-center gap-5 text-center"
                    role="status"
                  >
                    <span className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 ring-1 ring-primary/30">
                      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden>
                        <motion.path
                          d="M5 12.5l4.5 4.5L19 7.5"
                          stroke="var(--accent-lime)"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.6, delay: 0.15, ease: EASE_OUT_EXPO }}
                        />
                      </svg>
                    </span>
                    <h3 className="text-3xl font-light tracking-[-0.02em] text-text">
                      Message <span className="italic text-accent-gradient">sent</span>
                    </h3>
                    <p className="max-w-sm text-[15px] text-muted-text">Thanks for reaching out. I&apos;ll get back to you as soon as possible.</p>
                    <button type="button" onClick={() => setStatus("idle")} className="btn-ghost mt-2">
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="relative flex h-full flex-col gap-6"
                  >
                    <div className="space-y-1.5">
                      <h3 className="text-2xl font-light tracking-[-0.02em] text-text">Send a message</h3>
                      <p className="text-sm text-muted-text">I&apos;ll get back to you as soon as possible.</p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <FloatingField
                        id="contact-name"
                        label="Your name"
                        value={values.name}
                        onChange={(v) => set("name", v)}
                        onBlur={() => blur("name")}
                        error={touched.name ? errors.name : undefined}
                        autoComplete="name"
                      />
                      <FloatingField
                        id="contact-email"
                        label="Your email"
                        type="email"
                        value={values.email}
                        onChange={(v) => set("email", v)}
                        onBlur={() => blur("email")}
                        error={touched.email ? errors.email : undefined}
                        autoComplete="email"
                      />
                    </div>

                    <fieldset className="space-y-3">
                      <legend className="mb-3 text-sm text-muted-text">
                        What can I help with? <span className="text-faint">(optional)</span>
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {PROJECT_TYPES.map((type) => {
                          const selected = values.type === type;
                          return (
                            <button
                              key={type}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => set("type", selected ? "" : type)}
                              className={cn(
                                "relative h-10 rounded-full border px-4 text-sm transition-colors duration-300",
                                selected ? "border-transparent text-primary-foreground" : "border-border bg-soft text-muted-text hover:border-border-strong hover:text-text"
                              )}
                            >
                              {selected && (
                                <motion.span
                                  layoutId="contact-type"
                                  transition={{ type: "spring", stiffness: 400, damping: 34 }}
                                  className="absolute inset-0 rounded-full bg-primary"
                                />
                              )}
                              <span className="relative">{type}</span>
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <FloatingField
                      grow
                      id="contact-message"
                      label="Tell me about your project"
                      multiline
                      value={values.message}
                      onChange={(v) => set("message", v.slice(0, MESSAGE_MAX))}
                      onBlur={() => blur("message")}
                      error={touched.message ? errors.message : undefined}
                      counter={`${values.message.length} / ${MESSAGE_MAX}`}
                    />

                    {/* Honeypot: hidden from people, visible to bots */}
                    <input
                      type="checkbox"
                      name="botcheck"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden
                      checked={values.botcheck}
                      onChange={(e) => set("botcheck", e.target.checked)}
                      className="hidden"
                    />

                    <div className="flex flex-col-reverse gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                      <p className="flex items-center gap-2 text-xs text-faint">
                        <span className="relative flex h-2 w-2">
                          <span className="absolute inline-flex h-full w-full rounded-full bg-primary animate-ping-soft" />
                          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                        </span>
                        Ready for new challenges
                      </p>
                      <button type="submit" disabled={status === "sending"} className="btn-primary group/send h-12 px-6">
                        {status === "sending" ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground" />
                            Sending…
                          </>
                        ) : (
                          <>
                            Send message
                            <FaPaperPlane size={12} className="transition-transform duration-300 group-hover/send:-translate-y-0.5 group-hover/send:translate-x-0.5" />
                          </>
                        )}
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
            {SERVICES.map((service, i) => (
              <Reveal key={service.title} delay={i * 0.08} className="h-full">
                <SpotlightCard className="glass-card flex h-full flex-col gap-5 p-6 md:p-8">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-accent-text">
                      <service.icon size={16} />
                    </span>
                    <h3 className="text-[17px] font-medium tracking-[-0.015em] text-text">{service.title}</h3>
                  </div>
                  <ul className="grid flex-1 content-start gap-2.5 sm:grid-cols-2">
                    {service.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-muted-text">
                        <FaCheck size={9} className="mt-1.5 shrink-0 text-accent-text" />
                        {item}
                      </li>
                    ))}
                  </ul>
                  <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
                    <span className="mr-1 text-xs text-faint">{service.stackLabel}</span>
                    {service.stack.map(({ icon: Icon, name }) => (
                      <span key={name} title={name} className="flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-soft text-muted-text transition-colors hover:text-text">
                        <Icon size={14} aria-label={name} />
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
              </Reveal>
            ))}
        </div>
      </div>
    </section>
  );
};

type SOCIAL_ICON = React.ComponentType<{ size?: number; className?: string }>;

/** Input / textarea with a label that floats up when focused or filled. */
function FloatingField({
  id,
  label,
  value,
  onChange,
  onBlur,
  error,
  type = "text",
  multiline,
  counter,
  autoComplete,
  grow,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  onBlur: () => void;
  error?: string;
  type?: string;
  multiline?: boolean;
  counter?: string;
  autoComplete?: string;
  /** Fill the remaining height of a flex column (the message box). */
  grow?: boolean;
}) {
  const shared = {
    id,
    value,
    placeholder: " ",
    onBlur,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${id}-error` : undefined,
    className: cn(
      "peer w-full rounded-xl border bg-soft px-4 pb-2.5 pt-6 text-[15px] text-text transition-[border-color,box-shadow] duration-200 focus:outline-none focus:ring-2",
      error ? "border-destructive/70 focus:ring-destructive/20" : "border-border focus:border-primary/60 focus:ring-primary/20",
      multiline && "min-h-40 resize-y",
      grow && "h-full"
    ),
  };
  return (
    <div className={cn("space-y-1.5", grow && "flex flex-1 flex-col")}>
      <div className={cn("relative", grow && "flex-1")}>
        {multiline ? (
          <textarea {...shared} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input {...shared} type={type} autoComplete={autoComplete} onChange={(e) => onChange(e.target.value)} />
        )}
        <label
          htmlFor={id}
          className="pointer-events-none absolute left-4 top-2 text-xs text-faint transition-all duration-200 ease-out-expo peer-placeholder-shown:top-4 peer-placeholder-shown:text-[15px] peer-focus:top-2 peer-focus:text-xs peer-focus:text-accent-text"
        >
          {label}
        </label>
      </div>
      <div className="flex justify-between gap-3 text-xs">
        <AnimatePresence initial={false}>
          {error && (
            <motion.p
              id={`${id}-error`}
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              className="text-destructive"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
        {counter && <span className="ml-auto tabular-nums text-faint">{counter}</span>}
      </div>
    </div>
  );
}

export default ContactPage;
