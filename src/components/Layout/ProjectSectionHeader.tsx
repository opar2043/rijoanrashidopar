"use client";

import SplitHeading from "@/components/motion/SplitHeading";

/** Home "Selected work" header. */
const ProjectSectionHeader = ({ total = 0 }: { total?: number }) => (
  <SplitHeading
    eyebrow="Selected work"
    title="Things I've"
    focus="built recently"
    description="Explore some of my latest work and technical solutions developed recently."
    stat={total > 0 ? { value: total, label: "Projects shipped" } : undefined}
    action={{ href: "/projects", label: "View all projects" }}
  />
);

export default ProjectSectionHeader;
