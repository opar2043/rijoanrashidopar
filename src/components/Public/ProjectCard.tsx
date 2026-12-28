"use client";

import Image from "next/image";
import Link from "next/link";
import { FaArrowRight } from "react-icons/fa";
import type { PROJECT } from "@/service/type";

/**
 * Project card (design brief "Projects page card"): 16:10 cover, category pill,
 * title, 2-line description, and a result row with a lime dot + moving arrow.
 */
const ProjectCard = ({ project }: { project: PROJECT }) => {
  return (
    <Link
      href={`/projects/${project.slug}`}
      prefetch={false}
      aria-label={`View ${project.title}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
      }}
      className="spotlight group flex h-full flex-col rounded-2xl border border-border bg-elevated bg-[image:var(--card-shimmer)] p-2 transition-[border-color,transform] duration-300 ease-out-expo hover:-translate-y-1 hover:border-border-strong"
    >
      {/* Cover */}
      <div className="relative aspect-[16/9] overflow-hidden rounded-xl bg-soft">
        {project.coverImage ? (
          <Image
            src={project.coverImage}
            alt={project.title}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
            className="object-cover object-top transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-faint">No cover image</div>
        )}
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2.5 px-2.5 pb-2.5 pt-3.5">
        {project.category && <span className="pill self-start text-[11px]">{project.category}</span>}
        <h3 className="text-[16px] font-medium leading-snug tracking-[-0.015em] text-text line-clamp-2">
          {project.title}
        </h3>
        {project.shortDescription && (
          <p className="text-sm leading-relaxed text-muted-text line-clamp-2">{project.shortDescription}</p>
        )}

        {/* Result row */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-3">
          <span className="flex min-w-0 items-center gap-2 text-[13px] text-muted-text">
            {project.resultSummary && (
              <>
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary shadow-[0_0_8px_rgba(198,244,50,0.8)]" />
                <span className="truncate">{project.resultSummary}</span>
              </>
            )}
          </span>
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border text-muted-text transition-all duration-300 ease-out-expo group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
            <FaArrowRight size={11} className="transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
};

export default ProjectCard;
