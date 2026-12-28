"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { FiArrowUpRight, FiMonitor, FiRefreshCw, FiSmartphone, FiTablet } from "react-icons/fi";
import { EASE_OUT_EXPO, Reveal } from "@/components/motion/Reveal";

const DEVICES = [
  { id: "desktop", label: "Desktop", icon: FiMonitor, w: 1440, h: 900 },
  { id: "tablet", label: "Tablet", icon: FiTablet, w: 768, h: 1024 },
  { id: "mobile", label: "Mobile", icon: FiSmartphone, w: 390, h: 844 },
] as const;
type DeviceId = (typeof DEVICES)[number]["id"];

/** Tallest the scaled viewport may get on screen, so tablet/mobile fit without scrolling. */
const MAX_H = 680;
/** If the iframe hasn't loaded after this long, offer the new-tab link. */
const SLOW_MS = 12000;

/**
 * Interactive live preview: the live site in an iframe, rendered at the real
 * device width and scaled to fit. `embeddable` comes from a server-side header
 * check: false shows a fallback card instead of a blank frame.
 */
export default function LivePreview({
  url,
  domain,
  title,
  poster,
  embeddable,
}: {
  url: string;
  domain: string;
  title: string;
  poster?: string;
  embeddable: boolean | null;
}) {
  const [device, setDevice] = useState<DeviceId>("desktop");
  const [reloadKey, setReloadKey] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [slow, setSlow] = useState(false);
  const [width, setWidth] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);

  const spec = DEVICES.find((d) => d.id === device)!;
  const scale = width ? Math.min(1, width / spec.w, MAX_H / spec.h) : 0;

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (loaded || embeddable === false) return;
    const t = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(t);
  }, [loaded, reloadKey, embeddable]);

  const reload = () => {
    setLoaded(false);
    setSlow(false);
    setReloadKey((k) => k + 1);
  };

  return (
    <section id="live-preview" className="mt-24 scroll-mt-28 space-y-8 border-t border-border pt-16" aria-labelledby="live-preview-title">
      <Reveal className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <span className="eyebrow-pill">Interactive</span>
          <h2 id="live-preview-title" className="text-2xl font-light tracking-[-0.02em] text-text md:text-[28px]">
            Live <span className="italic text-accent-gradient">preview</span>
          </h2>
          <p className="max-w-xl text-[15px] leading-relaxed text-muted-text">
            Inspect the live deployment across desktop, tablet, and mobile viewports.
          </p>
        </div>

        {embeddable !== false && (
          <div role="tablist" aria-label="Viewport" className="inline-flex self-start rounded-full border border-border bg-elevated p-1 md:self-auto">
            {DEVICES.map((d) => {
              const active = d.id === device;
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDevice(d.id)}
                  className={`relative flex h-9 items-center gap-2 rounded-full px-4 text-sm transition-colors ${
                    active ? "text-primary-foreground" : "text-muted-text hover:text-text"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="preview-device"
                      className="absolute inset-0 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <Icon size={14} className="relative" />
                  <span className="relative hidden sm:inline">{d.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </Reveal>

      <Reveal>
        <div className="overflow-hidden rounded-2xl border border-border-strong bg-elevated">
          {/* Toolbar */}
          <div className="flex h-12 items-center gap-3 border-b border-border px-4">
            <span className="flex gap-1.5" aria-hidden>
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
            </span>
            <span className="mx-auto flex min-w-0 items-center gap-2 truncate rounded-md border border-border bg-soft px-3 py-1 text-xs text-faint">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${loaded ? "bg-primary" : "bg-white/25"}`} />
              <span className="truncate">{domain}</span>
              {embeddable !== false && (
                <span className="hidden tabular-nums text-faint/70 sm:inline">
                  · {spec.w}×{spec.h}
                </span>
              )}
            </span>
            {embeddable !== false && (
              <button
                onClick={reload}
                aria-label="Reload preview"
                className="flex h-8 w-8 items-center justify-center rounded-full text-muted-text transition-colors hover:bg-soft hover:text-text"
              >
                <FiRefreshCw size={14} />
              </button>
            )}
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open live site in a new tab"
              className="flex h-8 w-8 items-center justify-center rounded-full text-muted-text transition-colors hover:bg-soft hover:text-text"
            >
              <FiArrowUpRight size={15} />
            </a>
          </div>

          {/* Stage */}
          <div
            ref={stageRef}
            className="relative flex justify-center bg-soft p-4 sm:p-8"
            style={{ backgroundImage: "radial-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)", backgroundSize: "18px 18px" }}
          >
            {embeddable === false ? (
              <Blocked url={url} title={title} poster={poster} />
            ) : (
              <motion.div
                className={`relative overflow-hidden bg-bg shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] ${
                  device === "desktop" ? "rounded-lg" : "rounded-[22px] ring-[6px] ring-black/60"
                }`}
                initial={false}
                animate={{ width: spec.w * scale, height: spec.h * scale }}
                transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
              >
                {scale > 0 && (
                  <iframe
                    key={reloadKey}
                    src={url}
                    title={`${title} live preview (${spec.label})`}
                    loading="lazy"
                    sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
                    referrerPolicy="no-referrer-when-downgrade"
                    onLoad={() => setLoaded(true)}
                    className="absolute left-0 top-0 origin-top-left border-0 bg-white"
                    style={{ width: spec.w, height: spec.h, transform: `scale(${scale})` }}
                  />
                )}

                <AnimatePresence>
                  {!loaded && (
                    <motion.div
                      initial={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-elevated text-center"
                    >
                      <span className="h-8 w-8 animate-spin rounded-full border-2 border-border-strong border-t-primary" />
                      <p className="px-6 text-sm text-muted-text">
                        {slow ? "This is taking a while." : `Loading ${domain}…`}
                      </p>
                      {slow && (
                        <a href={url} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                          Open in new tab <FiArrowUpRight size={14} />
                        </a>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Blocked({ url, title, poster }: { url: string; title: string; poster?: string }) {
  return (
    <div className="relative flex aspect-[16/9] w-full max-w-4xl items-center justify-center overflow-hidden rounded-lg border border-border">
      {poster && (
        <Image src={poster} alt="" fill sizes="900px" className="scale-105 object-cover object-top opacity-30 blur-sm" />
      )}
      <div className="relative mx-6 max-w-md space-y-4 rounded-2xl border border-border-strong bg-bg/80 p-8 text-center backdrop-blur-md">
        <p className="text-lg font-light text-text">This site can&apos;t be embedded</p>
        <p className="text-sm leading-relaxed text-muted-text">
          {title}&apos;s live deployment blocks previews inside other pages. Open it in a new tab to explore it.
        </p>
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn-primary">
          Open live site <FiArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}
