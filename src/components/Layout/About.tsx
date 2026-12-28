"use client";

import React from "react";
import { motion } from "framer-motion";
import SectionHeading from "@/components/motion/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/Reveal";
import SpotlightCard from "@/components/motion/SpotlightCard";
import { Typewriter } from "react-simple-typewriter";
import {
  FaCode,
  FaTools,
  FaLightbulb,
  FaUserAlt,
  FaGraduationCap,
  FaGlobe,
  FaCalendarAlt,
  FaMoon,
  FaFutbol,
} from "react-icons/fa";
import {
  SiHtml5,
  SiTailwindcss,
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiExpress,
  SiFirebase,
  SiSupabase,
  SiMongodb,
  SiWordpress,
  SiWoocommerce,
  SiPrisma,
  SiPostgresql,
  SiJsonwebtokens,
  SiTypescript,
  SiGit,
  SiGithub,
} from "react-icons/si";

const SkillBadge = ({
  name,
  icon: Icon,
  color,
}: {
  name: string;
  icon: any;
  color?: string;
}) => (
  <motion.div
    whileHover={{ y: -3 }}
    className="flex items-center gap-2 bg-soft border border-border px-4 py-2 rounded-full hover:border-primary/40 transition-colors group"
  >
    <Icon
      className={
        color || "text-gray-400 group-hover:text-primary transition-colors"
      }
      size={16}
    />
    <span className="text-muted-text group-hover:text-text text-sm transition-colors">{name}</span>
  </motion.div>
);

const About = () => {
  const birthYear = 2001;
  const currentYear = new Date().getFullYear();
  const age = currentYear - birthYear;
  const techSkills = [
    { name: "React Js", icon: SiReact, color: "text-blue-400" },
    { name: "Next Js", icon: SiNextdotjs, color: "text-white" },
    { name: "Express Js", icon: SiExpress, color: "text-gray-300" },
    { name: "MongoDB", icon: SiMongodb, color: "text-green-600" },
    { name: "Prisma ORM", icon: SiPrisma, color: "text-indigo-400" },
    { name: "Postgres", icon: SiPostgresql, color: "text-blue-400" },
    { name: "Typescript", icon: SiTypescript, color: "text-blue-500" },
    { name: "Git & Github", icon: SiGithub, color: "text-gray-200" },
  ];

const softSkills = [
  "Communication",
  "Fast Learning",
  "Team Work",
  "Problem Solving"
];

  return (
    <section
      id="about"
      className="py-24 w-full max-w-[1200px] mx-auto bg-transparent text-text relative"
    >
      <div className="max-w-7xl mx-auto px-6  relative z-10">
        <SectionHeading
          eyebrow="About me"
          title="Turning complex problems into"
          focus="elegant solutions"
          description="A little about who I am, what I build, and the tools I reach for."
          className="mb-16 border-b border-border pb-10"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          {/* Left Column: Bio & Roles */}
          <div className="lg:col-span-7 space-y-12">
            <Reveal className="space-y-6">
              <h4 className="text-2xl md:text-3xl font-light leading-tight tracking-[-0.02em]">
                I am a passionate <br />
                <span className="text-accent-gradient italic text-4xl md:text-5xl font-normal">
                  <Typewriter
                    words={[
                      "Software Engineer",
                      "Fullstack Developer",
                      "WordPress Expert",
                      "Backend Architect",
                    ]}
                    loop={0}
                    cursor
                    cursorStyle="|"
                    typeSpeed={50}
                    deleteSpeed={30}
                    delaySpeed={1500}
                  />
                </span>
              </h4>

              <div className="relative">
                <p className="text-muted-text text-[17px] leading-relaxed">
                  I am a passionate Fullstack Developer (React / Next Js), eager
                  to expand my expertise in full-stack development. With a
                  strong foundation in web & App development, I am continuously
                  growing my knowledge and actively making my mark in the IT
                  field.
                </p>
                <motion.div
                  initial={{ scaleY: 0 }}
                  whileInView={{ scaleY: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute -left-6 top-0 w-px h-full origin-top bg-gradient-to-b from-primary to-transparent"
                />
              </div>
            </Reveal>

            {/* Tech Stack Grid */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <FaCode className="text-primary" />
                <h5 className="text-sm font-medium text-muted-text">
                  Technical Skills
                </h5>
              </div>
              <Stagger stagger={0.05} className="flex flex-wrap gap-3">
                {techSkills.map((skill, i) => (
                  <StaggerItem key={i}>
                    <SkillBadge {...skill} />
                  </StaggerItem>
                ))}
              </Stagger>
            </div>

            {/* Soft Skills */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <FaLightbulb className="text-primary" />
                <h5 className="text-sm font-medium text-muted-text">
                  Soft Skills
                </h5>
              </div>
              <div className="flex flex-wrap gap-4">
                {softSkills.map((skill, i) => (
                  <span
                    key={i}
                    className="px-4 py-1.5 bg-primary/[0.06] border border-primary/20 text-accent-text text-xs font-medium rounded-full"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Personal Info & Cards */}
          <div className="lg:col-span-5 space-y-8">
            {/* Minimalist Profile Frame */}
            <motion.div
              initial={{ clipPath: "inset(12% 12% 12% 12% round 16px)", opacity: 0 }}
              whileInView={{ clipPath: "inset(0% 0% 0% 0% round 16px)", opacity: 1 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="relative aspect-square md:aspect-video lg:aspect-[4/3] rounded-2xl overflow-hidden glass-card p-2 group shadow-xl"
            >
              <img
                src="https://i.ibb.co.com/tTCK1qPh/oparimg-1.jpg"
                alt="Rijoan Rashid"
                className="w-full h-full object-cover rounded-xl group-hover:scale-[1.03] transition-transform duration-700 ease-out-expo"
              />
            </motion.div>

            {/* Quick Info Grid - More Compact */}
            <Stagger className="grid grid-cols-2 gap-3">
              {[
                { icon: FaUserAlt, label: "Name", val: "Rijoan Rashid" },
                { icon: FaGlobe, label: "From", val: "Bangladesh" },
                { icon: FaGraduationCap, label: "Study", val: "B.Sc in CS" },
                { icon: FaCalendarAlt, label: "Age", val: `${age} Years` },
              ].map((item, i) => (
                <StaggerItem key={i}>
                <SpotlightCard className="glass-card p-4 rounded-xl group hover:border-primary/30">
                  <item.icon
                    className="text-primary mb-2 transition-transform group-hover:scale-110"
                    size={18}
                  />
                  <p className="text-xs text-faint mb-1">
                    {item.label}
                  </p>
                  <p className="text-sm text-text font-medium truncate">
                    {item.val}
                  </p>
                </SpotlightCard>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
