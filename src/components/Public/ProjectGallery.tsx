"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import ProjectCard from "./ProjectCard";
import type { PROJECT } from "@/service/type";
import { EASE_OUT_EXPO } from "@/components/motion/Reveal";

interface ProjectGalleryProps {
  projects: PROJECT[];
  /** Show at most this many cards. */
  limit?: number;
  /** Hide the filter chips (e.g. on the home page). */
  showFilters?: boolean;
}

/** Filter chips + 3 / 2 / 1 column grid. Projects arrive already sorted by the server. */
const ProjectGallery = ({ projects, limit, showFilters = true }: ProjectGalleryProps) => {
  const [active, setActive] = useState("all");

  const categories = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; count: number }>();
    projects.forEach((p) => {
      if (!p.categorySlug) return;
      const entry = map.get(p.categorySlug) || { slug: p.categorySlug, name: p.category, count: 0 };
      entry.count += 1;
      map.set(p.categorySlug, entry);
    });
    return [{ slug: "all", name: "All", count: projects.length }, ...map.values()];
  }, [projects]);

  const visible = useMemo(() => {
    const list = active === "all" ? projects : projects.filter((p) => p.categorySlug === active);
    return limit ? list.slice(0, limit) : list;
  }, [projects, active, limit]);

  return (
    <div className="space-y-10">
      {showFilters && categories.length > 2 && (
        <div role="tablist" aria-label="Filter projects" className="flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const selected = active === cat.slug;
            return (
              <button
                key={cat.slug}
                role="tab"
                aria-selected={selected}
                onClick={() => setActive(cat.slug)}
                className={`relative h-10 rounded-full border px-4 text-sm transition-colors duration-300 ${
                  selected
                    ? "border-transparent text-primary-foreground"
                    : "border-border bg-soft text-muted-text hover:border-border-strong hover:text-text"
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="project-filter"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    className="absolute inset-0 rounded-full bg-primary"
                  />
                )}
                <span className="relative">
                  {cat.name} <span className={selected ? "opacity-60" : "text-faint"}>{cat.count}</span>
                </span>
              </button>
            );
          })}
        </div>
      )}

      <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project, i) => (
            <motion.div
              layout
              key={project.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08, ease: EASE_OUT_EXPO }}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {visible.length === 0 && (
        <div className="rounded-2xl border border-border bg-elevated py-20 text-center text-[15px] text-muted-text">
          No projects to show yet.
        </div>
      )}
    </div>
  );
};

export default ProjectGallery;
