"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FaChevronDown, FaExternalLinkAlt } from "react-icons/fa";
import { EXPERIENCE } from "@/service/type";
import { toList, parseLinks, normalizeUrl } from "@/lib/entries";

interface ExperienceDetailsProps {
    experience: EXPERIENCE;
}

const ExperienceDetails = ({ experience }: ExperienceDetailsProps) => {
    const [isOpen, setIsOpen] = useState(false);

    const responsibilities = toList(experience.responsibilities);
    const projectLinks = parseLinks(experience.projectLinks);

    if (responsibilities.length === 0 && projectLinks.length === 0) return null;

    return (
        <div className="space-y-4">
            <button
                type="button"
                onClick={() => setIsOpen(prev => !prev)}
                aria-expanded={isOpen}
                className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-primary hover:text-primary-hover transition-colors"
            >
                <FaChevronDown className={`text-[10px] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
                {isOpen ? "Hide" : "Show"} responsibilities
            </button>

            <AnimatePresence initial={false}>
                {isOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                    >
                        <div className="space-y-5 pt-1">
                            {responsibilities.length > 0 && (
                                <ul className="space-y-2.5">
                                    {responsibilities.map((item, index) => (
                                        <li key={index} className="flex items-start gap-3">
                                            <span className="mt-[10px] w-1.5 h-1.5 rounded-full bg-primary shrink-0 shadow-[0_0_8px_rgba(198,244,50,0.6)]" />
                                            <span className="text-secondary leading-relaxed group-hover:text-white/70 transition-colors">
                                                {item}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {projectLinks.length > 0 && (
                                <div className="flex flex-wrap gap-2.5">
                                    {projectLinks.map((link, index) => (
                                        <a
                                            key={index}
                                            href={normalizeUrl(link.url)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group/link inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 hover:bg-primary hover:border-primary text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-300 hover:text-primary-foreground"
                                        >
                                            {link.name}
                                            <FaExternalLinkAlt size={9} className="opacity-60 group-hover/link:opacity-100" />
                                        </a>
                                    ))}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ExperienceDetails;