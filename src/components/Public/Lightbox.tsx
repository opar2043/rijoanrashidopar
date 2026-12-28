"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { FaChevronLeft, FaChevronRight, FaTimes } from "react-icons/fa";
import type { PROJECT_SCREENSHOT } from "@/service/type";
import { EASE_OUT_EXPO } from "@/components/motion/Reveal";

const noopSubscribe = () => () => {};

/**
 * Full-screen screenshot viewer. Rendered in a portal so page transforms can't
 * affect it. Keys: ← / → to browse, Esc to close.
 */
export default function Lightbox({
  images,
  index,
  onClose,
  onIndex,
  title,
}: {
  images: PROJECT_SCREENSHOT[];
  index: number | null;
  onClose: () => void;
  onIndex: (i: number) => void;
  title: string;
}) {
  // false during SSR, true in the browser (portals need document.body).
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index! + 1) % images.length);
      if (e.key === "ArrowLeft") onIndex((index! - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [open, index, images.length, onClose, onIndex]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${title} screenshots`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md md:p-10"
        >
          <AnimatePresence mode="wait">
            <motion.img
              key={images[index!]?.url}
              src={images[index!]?.url}
              alt={images[index!]?.caption || `${title} screenshot ${index! + 1}`}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] max-w-full rounded-xl border border-border object-contain shadow-2xl"
            />
          </AnimatePresence>

          <button
            ref={closeRef}
            onClick={onClose}
            aria-label="Close"
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-lg border border-border-strong bg-elevated text-text hover:border-primary/50"
          >
            <FaTimes size={14} />
          </button>

          {images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onIndex((index! - 1 + images.length) % images.length);
                }}
                aria-label="Previous screenshot"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-border-strong bg-elevated text-text hover:border-primary/50 md:left-6"
              >
                <FaChevronLeft size={13} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onIndex((index! + 1) % images.length);
                }}
                aria-label="Next screenshot"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-lg border border-border-strong bg-elevated text-text hover:border-primary/50 md:right-6"
              >
                <FaChevronRight size={13} />
              </button>
              <p className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border border-border bg-elevated px-3 py-1 text-xs text-muted-text">
                {index! + 1} / {images.length}
              </p>
            </>
          )}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
