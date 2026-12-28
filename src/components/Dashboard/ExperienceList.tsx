"use client";

import React, { useState, useEffect } from "react";
import { FaTrash, FaEdit, FaPlus, FaBriefcase, FaChevronDown, FaExternalLinkAlt, FaListUl, FaLink } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import api from "@/service/api";
import { toList, parseLinks, normalizeUrl } from "@/lib/entries";

type FormState = {
    company: string;
    joinDate: string;
    endDate: string;
    workingNow: boolean;
    position: string;
    details: string;
    responsibilities: string;
    projectLinks: string;
};

const EMPTY_FORM: FormState = {
    company: "",
    joinDate: "",
    endDate: "",
    workingNow: false,
    position: "",
    details: "",
    responsibilities: "",
    projectLinks: "",
};

export default function ExperienceList() {
    const [experiences, setExperiences] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const [formData, setFormData] = useState<FormState>(EMPTY_FORM);

    useEffect(() => {
        fetchExperiences();
    }, []);

    const fetchExperiences = async () => {
        try {
            const res = await api.get("/experience");
            setExperiences(res.data);
            setLoading(false);
        } catch (error) {
            console.error("Failed to fetch experiences", error);
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target as any;
        const checked = (e.target as any).checked;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const buildPayload = () => ({
        ...formData,
        responsibilities: toList(formData.responsibilities),
        projectLinks: parseLinks(formData.projectLinks).map(link => ({
            ...link,
            url: normalizeUrl(link.url),
        })),
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload = buildPayload();
            if (isEditing && editId) {
                await api.patch(`/experience/${editId}`, payload);
                toast.success("Experience updated successfully");
            } else {
                await api.post("/experience", payload);
                toast.success("Experience added successfully");
            }
            fetchExperiences();
            resetForm();
        } catch (error) {
            console.error("Error saving experience", error);
            toast.error("Failed to save experience");
        }
    };

    const handleEdit = (exp: any) => {
        setIsEditing(true);
        setEditId(exp._id);
        setFormData({
            company: exp.company || "",
            joinDate: exp.joinDate || "",
            endDate: exp.endDate || "",
            workingNow: exp.workingNow || false,
            position: exp.position || "",
            details: exp.details || "",
            responsibilities: toList(exp.responsibilities).join("\n"),
            projectLinks: parseLinks(exp.projectLinks)
                .map(link => `${link.name} | ${link.url}`)
                .join("\n"),
        });
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this experience?")) return;
        try {
            await api.delete(`/experience/${id}`);
            toast.success("Experience deleted");
            fetchExperiences();
        } catch (error) {
            console.error("Error deleting experience", error);
            toast.error("Failed to delete experience");
        }
    };

    const resetForm = () => {
        setIsEditing(false);
        setEditId(null);
        setFormData(EMPTY_FORM);
    };

    if (loading) return <div className="text-white text-center py-10">Loading...</div>;

    return (
        <div className="space-y-8">
            <div className="bg-elevated border border-white/5 p-6 rounded-sm shadow-xl">
                <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                    <FaBriefcase className="text-primary" /> {isEditing ? "Edit Experience" : "Add Experience"}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-secondary uppercase mb-1">Company Name</label>
                            <input 
                                required
                                name="company"
                                value={formData.company}
                                onChange={handleInputChange}
                                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2 text-white focus:border-primary/50 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-secondary uppercase mb-1">Position</label>
                            <input 
                                required
                                name="position"
                                value={formData.position}
                                onChange={handleInputChange}
                                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2 text-white focus:border-primary/50 outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-secondary uppercase mb-1">Join Date</label>
                            <input 
                                required
                                type="month"
                                name="joinDate"
                                value={formData.joinDate}
                                onChange={handleInputChange}
                                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2 text-white focus:border-primary/50 outline-none hover-secondary [color-scheme:dark]"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-secondary uppercase mb-1">End Date</label>
                            <input 
                                type="month"
                                name="endDate"
                                value={formData.endDate}
                                onChange={handleInputChange}
                                disabled={formData.workingNow}
                                className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2 text-white focus:border-primary/50 disabled:opacity-50 outline-none [color-scheme:dark]"
                            />
                            <div className="mt-2 flex items-center gap-2">
                                <input 
                                    type="checkbox"
                                    name="workingNow"
                                    checked={formData.workingNow}
                                    onChange={handleInputChange}
                                    id="workingNow"
                                    className="accent-primary w-4 h-4 cursor-pointer"
                                />
                                <label htmlFor="workingNow" className="text-xs text-white pb-0.5 cursor-pointer">Currently working here</label>
                            </div>
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs font-bold text-secondary uppercase mb-1">Details</label>
                        <textarea 
                            required
                            name="details"
                            value={formData.details}
                            onChange={handleInputChange}
                            rows={4}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2 text-white focus:border-primary/50 outline-none"
                        />
                    </div>

                    {/* Responsibilities — multiple entries */}
                    <div>
                        <label className="flex items-center gap-2 text-xs font-bold text-secondary uppercase mb-1">
                            <FaListUl className="text-primary" /> Responsibilities
                        </label>
                        <textarea 
                            name="responsibilities"
                            value={formData.responsibilities}
                            onChange={handleInputChange}
                            rows={5}
                            placeholder={"Built the billing module\nLed weekly code reviews"}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2 text-white placeholder:text-secondary/30 focus:border-primary/50 outline-none whitespace-pre-wrap"
                        />
                        <p className="mt-1 text-[11px] text-secondary/60">
                            One responsibility per line (or separated by a dot). Each becomes a bullet point on the public site.
                        </p>
                        {toList(formData.responsibilities).length > 0 && (
                            <ul className="mt-3 space-y-1.5">
                                {toList(formData.responsibilities).map((item, i) => (
                                    <li key={i} className="flex items-start gap-2 text-xs text-white/80">
                                        <span className="mt-[7px] w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                        <span className="leading-relaxed">{item}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    {/* Project Links — multiple "Name | url" entries */}
                    <div>
                        <label className="flex items-center gap-2 text-xs font-bold text-secondary uppercase mb-1">
                            <FaLink className="text-primary" /> Project Links
                        </label>
                        <textarea 
                            name="projectLinks"
                            value={formData.projectLinks}
                            onChange={handleInputChange}
                            rows={4}
                            placeholder={"E-Shop | https://github.com/user/e-shop\nAnalytics | https://my-analytics.vercel.app"}
                            className="w-full bg-white/5 border border-white/10 rounded-sm px-4 py-2 text-white placeholder:text-secondary/30 focus:border-primary/50 outline-none font-mono text-xs whitespace-pre-wrap"
                        />
                        <p className="mt-1 text-[11px] text-secondary/60">
                            One project per line as <span className="font-mono text-white/70">Name | https://...</span>. Only the name is shown on the public site.
                        </p>
                        {parseLinks(formData.projectLinks).length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                                {parseLinks(formData.projectLinks).map((link, i) => (
                                    <span key={i} className="flex items-center gap-2 bg-primary/5 border border-primary/20 px-3 py-1.5 rounded-sm text-[11px] font-bold text-primary">
                                        {link.name}
                                        <FaExternalLinkAlt size={9} className="opacity-60" />
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end gap-4">
                        {isEditing && (
                            <button type="button" onClick={resetForm} className="px-6 py-2 bg-white/10 hover:bg-white/20 transition-all text-white rounded-sm text-sm uppercase tracking-widest font-bold">
                                Cancel
                            </button>
                        )}
                        <button type="submit" className="px-6 py-2 bg-primary hover:bg-primary-hover transition-all text-primary-foreground rounded-sm text-sm uppercase tracking-widest font-bold flex items-center gap-2 hover:text-primary-foreground">
                            {isEditing ? <FaEdit /> : <FaPlus />} {isEditing ? 'Update' : 'Add'} Experience
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-elevated border border-white/5 p-6 rounded-sm shadow-xl space-y-4">
                <h2 className="text-xl font-bold text-white mb-4">Experience List</h2>
                {experiences.length === 0 ? (
                    <p className="text-secondary opacity-60">No experiences listed yet.</p>
                ) : (
                    <div className="grid gap-4">
                        {experiences.map((exp) => {
                            const responsibilities = toList(exp.responsibilities);
                            const projectLinks = parseLinks(exp.projectLinks);
                            const hasMore = responsibilities.length > 0 || projectLinks.length > 0;
                            const isExpanded = expandedId === exp._id;

                            return (
                                <div key={exp._id} className="border border-white/10 p-4 rounded-sm bg-black/20 flex flex-col md:flex-row justify-between gap-4 transition-all hover:bg-white/5">
                                    <div className="space-y-2 flex-1">
                                        <h3 className="text-lg font-bold text-white">{exp.position} <span className="text-primary">@ {exp.company}</span></h3>
                                        <p className="text-xs font-medium text-secondary uppercase tracking-wider">
                                            {exp.joinDate} - {exp.workingNow ? "Present" : exp.endDate}
                                        </p>
                                        <p className="text-sm text-white/80 whitespace-pre-wrap">{exp.details}</p>

                                        {hasMore && (
                                            <button
                                                type="button"
                                                onClick={() => setExpandedId(isExpanded ? null : exp._id)}
                                                className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary hover:text-primary-hover transition-colors"
                                            >
                                                <FaChevronDown className={`transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`} />
                                                {isExpanded ? "Hide" : "Show"} responsibilities ({responsibilities.length}) & links ({projectLinks.length})
                                            </button>
                                        )}

                                        <AnimatePresence initial={false}>
                                            {isExpanded && hasMore && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="pt-3 space-y-4">
                                                        {responsibilities.length > 0 && (
                                                            <ul className="space-y-1.5">
                                                                {responsibilities.map((item: string, i: number) => (
                                                                    <li key={i} className="flex items-start gap-2 text-sm text-white/80">
                                                                        <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                                                                        <span className="leading-relaxed">{item}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        )}

                                                        {projectLinks.length > 0 && (
                                                            <div className="flex flex-wrap gap-2 pt-1">
                                                                {projectLinks.map((link, i) => (
                                                                    <a
                                                                        key={i}
                                                                        href={normalizeUrl(link.url)}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.15em] text-white/90 border border-white/10 bg-white/5 hover:bg-primary hover:border-primary hover:text-primary-foreground px-3 py-1.5 rounded-sm transition-all"
                                                                    >
                                                                        {link.name} <FaExternalLinkAlt size={9} />
                                                                    </a>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <button onClick={() => handleEdit(exp)} className="p-2 bg-primary/20 text-primary rounded-sm hover:bg-primary hover:text-primary-foreground transition-colors">
                                            <FaEdit />
                                        </button>
                                        <button onClick={() => handleDelete(exp._id)} className="p-2 bg-red-500/20 text-red-500 rounded-sm hover:bg-red-500 hover:text-white transition-colors">
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}