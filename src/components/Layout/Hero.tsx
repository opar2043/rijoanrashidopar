"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState, useEffect } from "react";
import { FaArrowRight, FaDownload } from "react-icons/fa";
import api from "@/service/api";
import { socialApi, type SOCIALS } from "@/service/socials";
import { buildSocialLinks } from "@/lib/socialLinks";
import HeroArcGlow from "@/components/effects/HeroArcGlow";
import SparkleDots from "@/components/effects/SparkleDots";
import { EASE_OUT_EXPO, WordReveal } from "@/components/motion/Reveal";

const ROLES = ["Software Engineer", "Fullstack Developer", "Next.js Engineer", "Backend Architect", "WordPress Expert"];

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 16, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.7, delay, ease: EASE_OUT_EXPO },
});

const Hero = () => {
  const [resumeLink, setResumeLink] = useState("https://drive.google.com/file/d/1bBt8VAFo4UdpLsObbIj9BSVlN-T4WXRC/view");
  const [socials, setSocials] = useState<SOCIALS>({});
  const [role, setRole] = useState(0);
  const socialLinks = buildSocialLinks(socials);

  useEffect(() => {
    socialApi
      .getSocials()
      .then((data) => setSocials(data))
      .catch((err) => console.error("Error fetching social links:", err));
  }, []);

  useEffect(() => {
    api.get("/settings/resume")
      .then((res) => {
        if (res.data?.link) setResumeLink(res.data.link);
      })
      .catch((err) => console.error("Error fetching resume link:", err));
  }, []);

  useEffect(() => {
    const id = setInterval(() => setRole((r) => (r + 1) % ROLES.length), 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative isolate w-full min-h-[90vh] px-4 sm:px-6 lg:px-8 py-16 flex items-center">
      <HeroArcGlow />
      <SparkleDots />

      <div className="max-w-[1200px] w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-14 lg:gap-20">
        {/* Left: text */}
        <div className="flex-1 space-y-8 order-2 md:order-1">
          <motion.div {...enter(0.05)}>
            <span className="inline-flex items-center gap-2.5 rounded-full border border-border bg-soft/70 px-3.5 py-1.5 text-xs font-medium text-muted-text backdrop-blur">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-primary animate-ping-soft" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              Available for new projects
            </span>
          </motion.div>

          <div className="space-y-5">
            <h1 className="text-[clamp(2.25rem,4.6vw,4rem)] font-light leading-[1.12] tracking-[-0.025em] text-text">
              <WordReveal text="Hello, I'm" focus="Rijoan Rashid Opar" delay={0.15} animateOnMount />
            </h1>

            <motion.div {...enter(0.55)} className="flex items-center gap-3 text-xl md:text-2xl font-light text-muted-text">
              <span>a</span>
              <span className="relative inline-grid h-[1.4em] overflow-hidden text-text">
                {/* Invisible longest role reserves the width, so no role is clipped. */}
                <span aria-hidden className="invisible whitespace-nowrap font-normal">
                  {ROLES.reduce((a, b) => (b.length > a.length ? b : a))}
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={ROLES[role]}
                    initial={{ y: "100%", opacity: 0 }}
                    animate={{ y: "0%", opacity: 1 }}
                    exit={{ y: "-100%", opacity: 0 }}
                    transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
                    className="absolute left-0 whitespace-nowrap font-normal"
                  >
                    {ROLES[role]}
                  </motion.span>
                </AnimatePresence>
              </span>
            </motion.div>
          </div>

          <motion.p {...enter(0.7)} className="text-[15px] md:text-[17px] leading-relaxed max-w-2xl text-muted-text">
            I&apos;m a passionate Fullstack Developer with strong expertise in both frontend and backend development, specializing in React, Next.js, Node.js, Express.js, and modern web technologies. I enjoy building scalable, user-friendly, and visually appealing applications that deliver seamless digital experiences. Alongside my technical skills, I value communication, teamwork, and continuous learning. As a dedicated CSE student, I constantly improve my knowledge and stay updated with the latest industry trends to grow as a professional software developer.
          </motion.p>

          <motion.div {...enter(0.85)} className="flex flex-wrap items-center gap-3">
            <a href={resumeLink} target="_blank" rel="noopener noreferrer" className="btn-primary">
              <FaDownload size={13} /> Download CV
            </a>
            <Link href="/projects" prefetch={false} className="btn-ghost group">
              View projects
              <FaArrowRight size={12} className="transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </motion.div>

          {socialLinks.length > 0 && (
            <motion.div {...enter(1)} className="flex items-center gap-4 pt-2">
              <span className="text-xs text-faint">Find me on</span>
              <span className="h-px w-8 bg-border-strong" />
              <div className="flex gap-2.5">
                {socialLinks.map((social, i) => (
                  <motion.a
                    key={social.key}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.key}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.05 + i * 0.06, duration: 0.4, ease: EASE_OUT_EXPO }}
                    whileHover={{ y: -3 }}
                    className="w-11 h-11 rounded-lg border border-border bg-soft flex items-center justify-center text-muted-text hover:text-primary hover:border-primary/40 transition-colors duration-300"
                  >
                    <social.Icon size={18} />
                  </motion.a>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right: portrait */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, filter: "blur(10px)" }}
          animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={{ duration: 1, delay: 0.2, ease: EASE_OUT_EXPO }}
          className="flex-1 flex justify-center items-center order-1 md:order-2"
        >
          <div className="animate-float">
          <div className="relative group">
            {/* Frame with a lime light travelling around its border */}
            <div className="relative rounded-[20px] p-px overflow-hidden">
              <div className="absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2">
                <div className="h-full w-full animate-spin [animation-duration:7s] bg-[conic-gradient(from_0deg,transparent_0%,rgba(198,244,50,0.85)_10%,transparent_24%,transparent_100%)]" />
              </div>
            <div className="relative w-[300px] h-[350px] md:w-[420px] md:h-[480px] rounded-[19px] bg-elevated p-3 overflow-hidden">
              <div className="relative w-full h-full rounded-xl overflow-hidden">
                <Image
                  src={"https://i.ibb.co.com/0RRRHY6p/opar2.jpg"}
                  alt="Rijoan Rashid Opar"
                  fill
                  priority
                  sizes="(min-width: 768px) 420px, 300px"
                  className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.04]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg/70 via-transparent to-transparent" />
              </div>
            </div>
            </div>

            {/* Floating stat chip */}
            <div
              className="absolute -bottom-5 -left-5 md:-left-8 rounded-xl border border-border-strong bg-elevated/90 backdrop-blur px-4 py-3 shadow-2xl"
            >
              <p className="text-[11px] text-faint">Stack</p>
              <p className="text-sm font-medium text-text">
                MERN · <span className="text-primary">Next.js</span>
              </p>
            </div>
          </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default Hero;
