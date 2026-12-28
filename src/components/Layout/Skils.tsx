"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  SiReact, SiNextdotjs, SiTailwindcss, SiHtml5, SiTypescript, 
  SiNodedotjs, SiExpress, SiMongodb, SiPostgresql, SiPrisma, 
  SiFirebase, SiSupabase, SiWordpress, SiWoocommerce, SiGit, 
  SiGithub, SiFigma,  SiJsonwebtokens,
  SiGo, SiCplusplus, SiC, SiOpenai,SiJavascript,
  SiFramer,
  SiShadcnui,
  SiZod,
  SiStripe,

  SiPostman,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import { FaJava, FaDatabase, FaCode } from "react-icons/fa";
import { cn } from "@/lib/utils";
import SectionHeading from "@/components/motion/SectionHeading";

const skillsData = [
  { name: "HTML", icon: SiHtml5, color: "text-orange-500" },
  { name: "Tailwind", icon: SiTailwindcss, color: "text-cyan-400" },
  { name: "React Js", icon: SiReact, color: "text-blue-400" },
  { name: "JavaScript", icon: SiJavascript, color: "text-yellow-400" },
  { name: "Shadcn UI", icon: SiShadcnui, color: "text-white" },
  { name: "Framer Motion", icon: SiFramer, color: "text-pink-500" },
  { name: "Zod", icon: SiZod, color: "text-blue-400" },
  { name: "Stripe", icon: SiStripe, color: "text-indigo-500" },
  { name: "Postman", icon: SiPostman, color: "text-orange-500" },
  { name: "Next Js", icon: SiNextdotjs, color: "text-white" },
  { name: "Node Js", icon: SiNodedotjs, color: "text-green-500" },
  { name: "Express Js", icon: SiExpress, color: "text-gray-300" },
  { name: "Firebase", icon: SiFirebase, color: "text-yellow-500" },
  { name: "Supabase", icon: SiSupabase, color: "text-emerald-500" },
  { name: "MongoDB", icon: SiMongodb, color: "text-green-600" },
  { name: "Wordpress", icon: SiWordpress, color: "text-blue-600" },
  { name: "WooCommerce", icon: SiWoocommerce, color: "text-purple-500" },
  { name: "Prisma ORM", icon: SiPrisma, color: "text-indigo-400" },
  { name: "Postgres", icon: SiPostgresql, color: "text-blue-400" },
  { name: "Jwt", icon: SiJsonwebtokens, color: "text-pink-500" },
  { name: "Typescript", icon: SiTypescript, color: "text-blue-500" },
  { name: "Git & Github", icon: SiGithub, color: "text-gray-200" },
  { name: "Better Auth", icon: SiOpenai, color: "text-amber-500" },
  { name: "GoLang", icon: SiGo, color: "text-cyan-500" },
  { name: "Java", icon: FaJava, color: "text-red-500" },
  { name: "SQL", icon: FaDatabase, color: "text-blue-500" },
  { name: "REST API", icon: FaCode, color: "text-gray-400" },
  { name: "React Native", icon: SiReact, color: "text-blue-300" },
  { name: "C", icon: SiC, color: "text-blue-600" },
  { name: "C++", icon: SiCplusplus, color: "text-blue-700" },
  { name: "Ai Tools", icon: SiOpenai, color: "text-emerald-400" },
  { name: "Figma", icon: SiFigma, color: "text-purple-400" },
  { name: "Vs Code", icon: VscVscode, color: "text-blue-500" },
];

const SkillsGrid = () => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
    className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-4"
  >
    {skillsData.map((skill, i) => (
      <motion.div
        key={skill.name}
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ delay: (i % 9) * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        whileHover={{ y: -4 }}
        className="glass-card p-4 rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary/40 group cursor-default"
      >
        <div className="relative">
          <skill.icon className={cn("text-xl transition-all duration-500 group-hover:scale-110", skill.color)} />
          <div className={cn("absolute inset-0 blur-md opacity-0 group-hover:opacity-20 transition-opacity duration-500", skill.color.replace('text-', 'bg-'))} />
        </div>
        <span className="text-xs text-muted-text text-center group-hover:text-text transition-colors">{skill.name}</span>
      </motion.div>
    ))}
  </motion.div>
);

const SkillsMarquee = () => {
  const row1 = skillsData.slice(0, 14);
  const row2 = skillsData.slice(14);

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-6 py-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]"
    >
      {/* Row 1: Left to Right */}
      <div className="flex w-fit animate-marquee hover:[animation-play-state:paused]">
        {[...row1, ...row1].map((skill, i) => (
          <div key={i} className="flex items-center gap-3 glass-card px-4 py-3.5 mx-2 rounded-full min-w-[150px] hover:border-primary/30">
            <skill.icon className={cn("text-lg", skill.color)} />
            <span className="text-muted-text text-sm">{skill.name}</span>
          </div>
        ))}
      </div>

      {/* Row 2: Right to Left (Inverse Marquee) */}
      <div className="flex w-fit animate-marquee-reverse hover:[animation-play-state:paused]">
        {[...row2, ...row2].map((skill, i) => (
          <div key={i} className="flex items-center gap-3 glass-card px-4 py-3.5 mx-2 rounded-full min-w-[150px] hover:border-primary/30">
            <skill.icon className={cn("text-lg", skill.color)} />
            <span className="text-muted-text text-sm">{skill.name}</span>
          </div>
        ))}
      </div>

    </motion.div>
  );
};

const Skills = () => {
  const [activeTab, setActiveTab] = useState("grid");

  return (
    <section id="skills" className="py-24 w-full max-w-[1200px] mx-auto bg-transparent relative border-t border-border">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header */}
        <SectionHeading
          eyebrow="Professional skills"
          title="My"
          focus="tech stack"
          className="mb-14"
          action={
            <div className="flex rounded-full border border-border bg-elevated p-1">
              {[
                { id: "grid", label: "Grid view" },
                { id: "marquee", label: "Preference" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative px-5 py-2 rounded-full text-sm transition-colors duration-300",
                    activeTab === tab.id ? "text-primary-foreground" : "text-muted-text hover:text-text"
                  )}
                >
                  {activeTab === tab.id && (
                    <motion.span
                      layoutId="skills-tab"
                      transition={{ type: "spring", stiffness: 400, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-primary"
                    />
                  )}
                  <span className="relative">{tab.label}</span>
                </button>
              ))}
            </div>
          }
        />

        {/* Content Area */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {activeTab === "grid" ? (
              <SkillsGrid key="grid" />
            ) : (
              <SkillsMarquee key="marquee" />
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

export default Skills;
