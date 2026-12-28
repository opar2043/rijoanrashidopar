"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

/**
 * Card whose lime glow follows the pointer (see .spotlight in globals.css).
 * Writes CSS variables only, so it never re-renders on mouse move.
 */
export default function SpotlightCard({
  className,
  children,
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={ref}
      onPointerMove={(e) => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className={cn("spotlight", className)}
      {...rest}
    >
      {children}
    </div>
  );
}
