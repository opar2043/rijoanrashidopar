"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { FaArrowLeft, FaArrowRight, FaCheck, FaExpand, FaGithub } from "react-icons/fa";
import { FiArrowDown, FiArrowUpRight, FiChevronRight } from "react-icons/fi";
import type { PROJECT_DETAIL, PROJECT_LITE, PROJECT_SCREENSHOT } from "@/service/type";
import { displayDomain, formatProjectDate, parseCaseStudy } from "@/lib/caseStudy";
import { EASE_OUT_EXPO, Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import HeroArcGlow from "@/components/effects/HeroArcGlow";
import { cn } from "@/lib/utils";
import Lightbox from "./Lightbox";
import LivePreview from "./LivePreview";

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: EASE_OUT_EXPO },
});

/** githubUrl may be an internal path such as "/private"; only real URLs get a button. */
const isExternal = (url: string) => /^https?:\/\//i.test(url);

export default function ProjectDetail({
  data,
  embeddable = null,
  previewable = false,
}: {
  data: PROJECT_DETAIL;
  /** Server-side header check: false means the live site refuses to be framed. */
  embeddable?: boolean | null;
  /** liveUrl is a real web page (not an image or missing). */
  previewable?: boolean;
}) {
  const { project, prev, next } = data;
  const [shot, setShot] = useState<number | null>(null);
  const closeShot = useCallback(() => setShot(null), []);

  const sections = parseCaseStudy(project.description, project.title);
  const domain = displayDomain(project.liveUrl);
  const date = formatProjectDate(project.createdAt);
  const hasGithub = isExternal(project.githubUrl);

  // Every image of the project: cover first, then screenshots, without duplicates.
  const gallery: PROJECT_SCREENSHOT[] = [];
  const seen = new Set<string>();
  for (const img of [
    ...(project.coverImage ? [{ url: project.coverImage, caption: "Cover" }] : []),
    ...project.screenshots,
  ]) {
    if (!img.url || seen.has(img.url)) continue;
    seen.add(img.url);
    gallery.push(img);
  }
  // A cover alone is already shown in the browser frame above.
  const showGallery = gallery.length > 1;

  const meta = [
    { label: "Client", value: project.clientName },
    { label: "Category", value: project.category },
    { label: "Year", value: date },
  ].filter((row) => row.value);

  // "On this page" entries: titled case-study sections, then preview and gallery.
  const toc = [
    ...sections.map((s, i) => ({ id: `section-${i + 1}`, label: s.title })).filter((t) => t.label),
    ...(previewable ? [{ id: "live-preview", label: "Live preview" }] : []),
    ...(showGallery ? [{ id: "gallery", label: "Gallery" }] : []),
  ];
  const active = useActiveSection(toc.map((t) => t.id));

  return (
    <article className="relative isolate">
      <HeroArcGlow />

      <div className="mx-auto max-w-[1200px] px-4 pb-24 pt-10 sm:px-6 lg:px-8">
        {/* ---------- Breadcrumb ---------- */}
        <motion.nav {...rise(0)} aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm text-faint">
          <Link href="/projects" prefetch={false} className="group inline-flex items-center gap-2 transition-colors hover:text-text">
            <FaArrowLeft size={10} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
            Projects
          </Link>
          {project.category && (
            <>
              <FiChevronRight size={13} className="shrink-0" />
              <span className="truncate">{project.category}</span>
            </>
          )}
        </motion.nav>

        {/* ---------- Header ---------- */}
        <header className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end lg:gap-16">
          <div className="space-y-6">
            <motion.h1
              {...rise(0.05)}
              className="text-balance text-[clamp(2rem,4.2vw,3.5rem)] font-light leading-[1.08] tracking-[-0.03em] text-text"
            >
              {project.title}
            </motion.h1>
            {project.shortDescription && (
              <motion.p {...rise(0.12)} className="max-w-2xl text-[17px] leading-relaxed text-muted-text">
                {project.shortDescription}
              </motion.p>
            )}
            {(project.liveUrl || hasGithub || previewable) && (
              <motion.div {...rise(0.2)} className="flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-primary h-10 px-5 text-sm">
                    Visit live site <FiArrowUpRight size={15} />
                  </a>
                )}
                {hasGithub && (
                  <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost h-10 px-4 text-sm">
                    <FaGithub size={14} /> Source code
                  </a>
                )}
                {previewable && (
                  <a href="#live-preview" className="inline-flex h-10 items-center gap-1.5 px-2 text-sm text-muted-text transition-colors hover:text-text">
                    Try the live preview <FiArrowDown size={14} />
                  </a>
                )}
              </motion.div>
            )}
          </div>

          {(meta.length > 0 || project.resultSummary) && (
            <motion.dl
              {...rise(0.15)}
              className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-border bg-border"
            >
              {meta.map((row, i) => (
                <div
                  key={row.label}
                  className={cn("space-y-1.5 bg-elevated p-5", i === meta.length - 1 && meta.length % 2 === 1 && "col-span-2")}
                >
                  <dt className="text-xs text-faint">{row.label}</dt>
                  <dd className="text-[15px] leading-snug text-text">{row.value}</dd>
                </div>
              ))}
              {project.resultSummary && (
                <div className="col-span-2 space-y-1.5 bg-elevated p-5">
                  <dt className="text-xs text-faint">Result</dt>
                  <dd className="flex items-start gap-2 text-[15px] leading-snug text-text">
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(198,244,50,0.8)]" />
                    {project.resultSummary}
                  </dd>
                </div>
              )}
            </motion.dl>
          )}
        </header>

        {project.technologies.length > 0 && (
          <motion.div {...rise(0.25)} className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
            <span className="mr-2 text-xs text-faint">Built with</span>
            {project.technologies.map((t) => (
              <span key={t} className="pill">
                {t}
              </span>
            ))}
          </motion.div>
        )}

        {/* ---------- Cover in a browser frame ---------- */}
        {project.coverImage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.3, ease: EASE_OUT_EXPO }}
            className="relative mt-10"
          >
            <div
              aria-hidden
              className="absolute -inset-x-10 -inset-y-8 -z-10 rounded-[50%] opacity-70 blur-2xl"
              style={{ background: "var(--glow)" }}
            />
            <div className="overflow-hidden rounded-2xl border border-border-strong bg-elevated shadow-[0_40px_120px_-40px_rgba(198,244,50,0.25)]">
              <div className="flex h-10 items-center gap-3 border-b border-border px-4">
                <span className="flex gap-1.5" aria-hidden>
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                  <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
                </span>
                {domain && (
                  <span className="mx-auto truncate rounded-md border border-border bg-soft px-3 py-1 text-xs text-faint">
                    {domain}
                  </span>
                )}
              </div>
              <div className="relative aspect-[16/9] bg-soft">
                <Image
                  src={project.coverImage}
                  alt={project.title}
                  fill
                  priority
                  sizes="(min-width: 1200px) 1150px, 100vw"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </motion.div>
        )}

        {/* ---------- Contents + case study ---------- */}
        <div className={cn("mt-20 grid gap-10 lg:gap-16", toc.length > 1 && "lg:grid-cols-[200px_minmax(0,1fr)]")}>
          {toc.length > 1 && (
            <aside className="hidden lg:block">
              <nav aria-label="On this page" className="sticky top-24 space-y-4">
                <p className="text-xs text-faint">On this page</p>
                <ul className="space-y-1 border-l border-border">
                  {toc.map((t) => {
                    const on = active === t.id;
                    return (
                      <li key={t.id} className="relative">
                        {on && (
                          <motion.span
                            layoutId="toc-active"
                            className="absolute -left-px top-0 h-full w-px bg-primary"
                            transition={{ type: "spring", stiffness: 400, damping: 36 }}
                          />
                        )}
                        <a
                          href={`#${t.id}`}
                          className={cn(
                            "block py-1.5 pl-4 text-sm leading-snug transition-colors",
                            on ? "text-text" : "text-muted-text hover:text-text"
                          )}
                        >
                          {t.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 pt-2 text-sm text-accent-text transition-opacity hover:opacity-80"
                  >
                    Visit {domain || "live site"} <FiArrowUpRight size={14} />
                  </a>
                )}
              </nav>
            </aside>
          )}

          {/* Case study */}
          <div className="min-w-0 max-w-3xl space-y-14">
            {sections.map((section, i) => (
              <Reveal key={`${section.title}-${i}`} id={`section-${i + 1}`} className="scroll-mt-28 space-y-4">
                {section.title && (
                  <h2 className="flex items-baseline gap-3 text-2xl font-light tracking-[-0.02em] text-text md:text-[28px]">
                    <span className="text-sm font-medium tabular-nums text-accent-text">{String(i + 1).padStart(2, "0")}</span>
                    {section.title}
                  </h2>
                )}
                {section.paragraphs.map((p, j) => (
                  <p key={j} className="text-[17px] leading-[1.75] text-muted-text">
                    {p}
                  </p>
                ))}
                {section.bullets.length > 0 && (
                  <Stagger className="grid gap-3 pt-1 sm:grid-cols-2">
                    {section.bullets.map((b, j) => (
                      <StaggerItem key={j} className="flex items-start gap-3 rounded-xl border border-border bg-elevated p-4">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-accent-text">
                          <FaCheck size={9} />
                        </span>
                        <span className="text-[15px] leading-relaxed text-text">{b}</span>
                      </StaggerItem>
                    ))}
                  </Stagger>
                )}
              </Reveal>
            ))}
          </div>
        </div>

        {/* ---------- Interactive live preview ---------- */}
        {previewable && (
          <LivePreview
            url={project.liveUrl}
            domain={domain || project.liveUrl}
            title={project.title}
            poster={project.coverImage}
            embeddable={embeddable}
          />
        )}

        {/* ---------- Gallery: every project image ---------- */}
        {showGallery && (
          <section id="gallery" className="mt-24 scroll-mt-28 space-y-8 border-t border-border pt-16">
            <Reveal className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-2xl font-light tracking-[-0.02em] text-text md:text-[28px]">
                Project <span className="italic text-accent-gradient">gallery</span>
              </h2>
              <span className="pill tabular-nums">{gallery.length} images</span>
            </Reveal>
            <Stagger className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((s, i) => {
                const lead = i === 0 && gallery.length >= 3;
                return (
                  <StaggerItem key={s.url} className={lead ? "sm:col-span-2 lg:row-span-2" : ""}>
                    <button
                      onClick={() => setShot(i)}
                      aria-label={`Open image ${i + 1} of ${gallery.length}`}
                      className={`group relative block w-full overflow-hidden rounded-xl border border-border bg-soft transition-colors hover:border-border-strong ${
                        lead ? "aspect-[16/10] lg:aspect-auto lg:h-full" : "aspect-[16/10]"
                      }`}
                    >
                      <Image
                        src={s.url}
                        alt={s.caption || `${project.title} image ${i + 1}`}
                        fill
                        sizes={lead ? "(min-width: 1024px) 780px, 100vw" : "(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"}
                        className="object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                      />
                      <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-bg/85 via-bg/30 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                        <span className="truncate text-left text-sm text-text">{s.caption || project.title}</span>
                        <span className="shrink-0 text-xs tabular-nums text-faint">
                          {String(i + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}
                        </span>
                      </span>
                      <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-border-strong bg-bg/70 text-text opacity-0 backdrop-blur transition-opacity group-hover:opacity-100">
                        <FaExpand size={11} />
                      </span>
                    </button>
                  </StaggerItem>
                );
              })}
            </Stagger>
            <Lightbox images={gallery} index={shot} onClose={closeShot} onIndex={setShot} title={project.title} />
          </section>
        )}

        {/* ---------- Previous / next ---------- */}
        {(prev || next) && (
          <nav aria-label="More projects" className="mt-24 grid gap-4 border-t border-border pt-16 sm:grid-cols-2">
            {prev ? <NeighbourLink project={prev} direction="prev" /> : <span />}
            {next && <NeighbourLink project={next} direction="next" />}
          </nav>
        )}

        {/* ---------- Final CTA ---------- */}
        <Reveal className="relative mt-24 overflow-hidden rounded-2xl border border-border bg-elevated px-6 py-16 text-center">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-[-60%] h-[420px] w-[800px] max-w-[160vw] -translate-x-1/2 rounded-[50%]"
            style={{ background: "var(--glow)" }}
          />
          <div className="relative mx-auto max-w-2xl space-y-5">
            <span className="eyebrow-pill">Work together</span>
            <h2 className="text-[clamp(2rem,4vw,3.25rem)] font-light leading-[1.15] tracking-[-0.02em] text-text">
              Have a project <span className="italic text-accent-gradient">in mind?</span>
            </h2>
            <p className="text-[17px] text-muted-text">Tell me what you&apos;re building and I&apos;ll get back to you.</p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link href="/#contact" prefetch={false} className="btn-primary">
                Get in touch <FaArrowRight size={12} />
              </Link>
              <Link href="/projects" prefetch={false} className="btn-ghost">
                View all projects
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </article>
  );
}

/** Id of the section currently in the reading band of the viewport. */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? "");
  const key = ids.join("|");
  useEffect(() => {
    const els = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [key]);
  return active;
}

function NeighbourLink({ project, direction }: { project: PROJECT_LITE; direction: "prev" | "next" }) {
  const isNext = direction === "next";
  return (
    <Link
      href={`/projects/${project.slug}`}
      prefetch={false}
      className={`group glass-card flex items-center gap-4 p-4 ${isNext ? "sm:flex-row-reverse sm:text-right" : ""}`}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-text transition-colors group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
        {isNext ? (
          <FaArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
        ) : (
          <FaArrowLeft size={12} className="transition-transform group-hover:-translate-x-0.5" />
        )}
      </span>
      <span className="min-w-0">
        <span className="block text-xs text-faint">{isNext ? "Next project" : "Previous project"}</span>
        <span className="block truncate text-[15px] text-text">{project.title}</span>
      </span>
    </Link>
  );
}
