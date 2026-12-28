import React from 'react';
import api from "@/service/api";
import { EXPERIENCE } from "@/service/type";
import ExperienceDetails from "./ExperienceDetails";
import SectionHeading from "@/components/motion/SectionHeading";
import { Reveal } from "@/components/motion/Reveal";
import SpotlightCard from "@/components/motion/SpotlightCard";

async function getExperiences() {
  try {
    const res = await api.get("/experience");
    return res.data || [];
  } catch (error) {
    console.error("Failed to fetch experiences", error);
    return [];
  }
}

export default async function PublicExperience() {
  const experiences = await getExperiences();

  if (!experiences || experiences.length === 0) {
    return null;
  }

  return (
    <section id="experience" className="py-24 w-full max-w-[1200px] mx-auto relative border-t border-border">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <SectionHeading eyebrow="Career journey" title="Where I've" focus="worked" className="mb-14" />

        <div className="relative border-l border-border ml-4 md:ml-6 space-y-10">
        {experiences.map((exp: EXPERIENCE, index: number) => (
          <Reveal key={exp._id || index} delay={index * 0.06} className="relative pl-6 md:pl-12 group">
            {/* Timeline Dot */}
            <div className="absolute -left-[5px] top-4 w-2.5 h-2.5 rounded-full bg-primary ring-4 ring-bg group-hover:scale-150 transition-transform duration-500 shadow-[0_0_12px_rgba(198,244,50,0.7)]" />
            
            <SpotlightCard className="glass-card p-6 md:p-8 space-y-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-2">
                  <h3 className="text-xl md:text-2xl font-medium text-text tracking-[-0.015em]">
                    {exp.position}
                  </h3>
                  <h4 className="text-accent-text font-medium text-sm">
                    @ {exp.company}
                  </h4>
                </div>
                <span className="inline-flex items-center px-4 py-2 bg-soft border border-border rounded-full text-xs text-faint whitespace-nowrap">
                  {exp.joinDate} - {exp.workingNow ? "Present" : exp.endDate}
                </span>
              </div>
              <p className="text-[15px] text-muted-text leading-relaxed whitespace-pre-wrap">
                {exp.details}
              </p>
              <ExperienceDetails experience={exp} />
            </SpotlightCard>
          </Reveal>
        ))}
        </div>
      </div>
    </section>
  );
}
