"use client"

import React, { useEffect, useMemo, useState } from 'react'
import Link from "next/link";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { FaArrowDown, FaArrowUp, FaEdit, FaEyeSlash, FaHome, FaSearch, FaThumbtack, FaTrash } from "react-icons/fa";
import { FiArrowUpRight } from "react-icons/fi";
import { isAxiosError } from 'axios';
import { projectApi } from '@/service/projects';
import { apiErrorMessage } from '@/service/api';
import type { PROJECT } from '@/service/type';
import { HOME_PROJECT_LIMIT, homepageProjects } from '@/lib/homepage';
import { cn } from '@/lib/utils';

const isPublic = (p: PROJECT) => p.status === "published" && p.isVisible

/**
 * Admin project list. The table order is the rank (#1 = first everywhere).
 * Rank with the arrows or type a position; pin projects to the homepage.
 * The "Homepage" panel shows exactly what the home page renders.
 */
const ProjectTable = () => {
    const [projects, setProjects] = useState<PROJECT[] | null>(null)
    const [error, setError] = useState<{ message: string; hint?: string } | null>(null)
    const [query, setQuery] = useState("")
    const [busyId, setBusyId] = useState<string | null>(null)

    useEffect(() => {
        projectApi.adminList()
            .then(setProjects)
            .catch((e) => {
                const status = isAxiosError(e) ? e.response?.status : undefined
                if (status === 404) {
                    setError({
                        message: "The API server doesn't have the dashboard routes yet.",
                        hint: "Deploy the updated server/ folder (it adds /admin/projects), then reload this page. Your projects are safe in the database.",
                    })
                } else if (status === 401 || status === 403) {
                    setError({ message: "Admin access required.", hint: "Sign in with your admin account, then reload this page." })
                } else {
                    setError({ message: apiErrorMessage(e, "Failed to load projects") })
                }
            })
    }, [])

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase()
        if (!projects) return []
        if (!q) return projects
        return projects.filter((p) => `${p.title} ${p.category} ${p.technologies.join(" ")}`.toLowerCase().includes(q))
    }, [projects, query])

    const home = useMemo(() => homepageProjects((projects || []).filter(isPublic)), [projects])
    const homeSlot = useMemo(() => new Map(home.map((p, i) => [p.id, i + 1])), [home])

    const handleDelete = async (p: PROJECT) => {
        if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return
        setBusyId(p.id)
        const toastId = toast.loading("Deleting project...")
        try {
            await projectApi.deleteProject(p.id)
            setProjects((list) => (list || []).filter((x) => x.id !== p.id))
            toast.success("Project deleted", { id: toastId })
        } catch (e) {
            toast.error(apiErrorMessage(e, "Failed to delete project"), { id: toastId })
        } finally {
            setBusyId(null)
        }
    }

    const togglePinned = async (p: PROJECT) => {
        setBusyId(p.id)
        try {
            const updated = await projectApi.updateProject(p.id, { featured: !p.featured })
            setProjects((list) => (list || []).map((x) => (x.id === p.id ? updated : x)))
            toast.success(updated.featured ? "Pinned to the homepage" : "Unpinned from the homepage")
        } catch (e) {
            toast.error(apiErrorMessage(e, "Could not update project"))
        } finally {
            setBusyId(null)
        }
    }

    /** Move the project at `from` to position `to` (0-based), then save the full order. */
    const moveTo = async (from: number, to: number) => {
        if (!projects) return
        const target = Math.max(0, Math.min(projects.length - 1, to))
        if (target === from) return
        const next = [...projects]
        const [item] = next.splice(from, 1)
        next.splice(target, 0, item)
        const previous = projects
        setProjects(next)
        try {
            await projectApi.reorderProjects(next.map((p) => p.id))
        } catch (e) {
            setProjects(previous)
            toast.error(apiErrorMessage(e, "Could not save the order"))
        }
    }

    if (error) {
        return (
            <div className="rounded-xl border border-border bg-elevated p-10 text-center">
                <p className="text-[15px] text-text">{error.message}</p>
                {error.hint && <p className="mx-auto mt-2 max-w-lg text-sm text-muted-text">{error.hint}</p>}
            </div>
        )
    }
    if (!projects) {
        return <div className="h-80 animate-pulse rounded-xl border border-border bg-elevated" />
    }

    const searching = query.trim().length > 0
    const pinnedCount = projects.filter((p) => p.featured && isPublic(p)).length

    return (
        <div className="space-y-6">
            {/* ---------- Homepage preview ---------- */}
            <section className="rounded-xl border border-border bg-elevated p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                        <p className="flex items-center gap-2 text-[15px] text-text">
                            <FaHome size={13} className="text-accent-text" /> Homepage
                        </p>
                        <p className="max-w-2xl text-sm text-muted-text">
                            The home page shows {HOME_PROJECT_LIMIT} projects: pinned ones first, in rank order, then the highest-ranked of the rest.
                            {pinnedCount > HOME_PROJECT_LIMIT && ` ${pinnedCount} are pinned, so only the top ${HOME_PROJECT_LIMIT} pinned show.`}
                        </p>
                    </div>
                    <span className="pill tabular-nums">{pinnedCount} pinned</span>
                </div>
                <ol className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <AnimatePresence initial={false} mode="popLayout">
                        {home.map((p, i) => (
                            <motion.li
                                layout
                                key={p.id}
                                initial={{ opacity: 0, scale: 0.96 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.96 }}
                                transition={{ duration: 0.3 }}
                                className="overflow-hidden rounded-lg border border-border bg-soft"
                            >
                                <div className="relative aspect-[16/10] bg-bg">
                                    {p.coverImage && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={p.coverImage} alt="" className="h-full w-full object-cover object-top" />
                                    )}
                                    <span className="absolute left-1.5 top-1.5 rounded-md bg-bg/80 px-1.5 py-0.5 text-[11px] tabular-nums text-text backdrop-blur">
                                        {i + 1}
                                    </span>
                                    {p.featured && (
                                        <span title="Pinned" className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-md bg-primary text-primary-foreground">
                                            <FaThumbtack size={9} />
                                        </span>
                                    )}
                                </div>
                                <p className="truncate px-2 py-1.5 text-xs text-muted-text">{p.title}</p>
                            </motion.li>
                        ))}
                    </AnimatePresence>
                    {Array.from({ length: Math.max(0, HOME_PROJECT_LIMIT - home.length) }).map((_, i) => (
                        <li key={`empty-${i}`} className="flex aspect-[16/10] items-center justify-center rounded-lg border border-dashed border-border text-xs text-faint">
                            Empty
                        </li>
                    ))}
                </ol>
            </section>

            {/* ---------- Toolbar ---------- */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <label className="relative block sm:w-80">
                    <span className="sr-only">Search projects</span>
                    <FaSearch size={12} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-faint" />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, category, tech…" className="input h-11 py-0 pl-9" />
                </label>
                <p className="text-sm text-faint">
                    {projects.length} total · {projects.filter((p) => p.status === "published").length} published
                </p>
            </div>
            {searching && <p className="text-xs text-faint">Clear the search to change the rank.</p>}

            {/* ---------- Table ---------- */}
            <div className="overflow-x-auto rounded-xl border border-border bg-elevated">
                <table className="w-full min-w-[860px] text-left">
                    <thead>
                        <tr className="border-b border-border text-xs text-faint">
                            <th className="px-4 py-3 font-medium">Rank</th>
                            <th className="px-4 py-3 font-medium">Project</th>
                            <th className="px-4 py-3 font-medium">Status</th>
                            <th className="px-4 py-3 font-medium">Homepage</th>
                            <th className="px-4 py-3 text-right font-medium">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {filtered.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-4 py-12 text-center text-[15px] text-muted-text">
                                    {searching ? "No projects match your search." : "No projects yet. Add your first one."}
                                </td>
                            </tr>
                        )}
                        {filtered.map((p) => {
                            const index = projects.indexOf(p)
                            const slot = homeSlot.get(p.id)
                            return (
                                <motion.tr
                                    layout="position"
                                    transition={{ duration: 0.3 }}
                                    key={p.id}
                                    className={cn("transition-colors hover:bg-soft/50", busyId === p.id && "opacity-50")}
                                >
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1.5">
                                            <RankInput
                                                key={`${p.id}-${index}`}
                                                value={index + 1}
                                                max={projects.length}
                                                disabled={searching}
                                                onCommit={(rank) => moveTo(index, rank - 1)}
                                            />
                                            <RowButton label="Move up" disabled={searching || index === 0} onClick={() => moveTo(index, index - 1)}><FaArrowUp size={10} /></RowButton>
                                            <RowButton label="Move down" disabled={searching || index === projects.length - 1} onClick={() => moveTo(index, index + 1)}><FaArrowDown size={10} /></RowButton>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="h-11 w-16 shrink-0 overflow-hidden rounded-md border border-border bg-soft">
                                                {p.coverImage && (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img src={p.coverImage} alt="" className="h-full w-full object-cover object-top" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="max-w-[260px] truncate text-sm text-text">{p.title}</p>
                                                <p className="max-w-[260px] truncate text-xs text-faint">{p.category}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <span className={cn("pill", p.status === "published" ? "border-primary/30 text-accent-text" : "")}>
                                                <span className={cn("h-1.5 w-1.5 rounded-full", p.status === "published" ? "bg-primary" : "bg-white/30")} />
                                                {p.status === "published" ? "Published" : "Draft"}
                                            </span>
                                            {!p.isVisible && <FaEyeSlash size={12} className="text-faint" title="Hidden" />}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={p.featured}
                                                aria-label={`Pin ${p.title} to the homepage`}
                                                disabled={busyId === p.id}
                                                onClick={() => togglePinned(p)}
                                                className={cn(
                                                    "relative h-6 w-11 shrink-0 rounded-full border transition-colors duration-300",
                                                    p.featured ? "border-primary bg-primary" : "border-border-strong bg-soft"
                                                )}
                                            >
                                                <motion.span
                                                    layout
                                                    transition={{ type: "spring", stiffness: 500, damping: 34 }}
                                                    className={cn(
                                                        "absolute top-0.5 h-4 w-4 rounded-full",
                                                        p.featured ? "right-0.5 bg-primary-foreground" : "left-0.5 bg-white/60"
                                                    )}
                                                />
                                            </button>
                                            <span className="text-xs text-faint">
                                                {slot ? <span className="text-accent-text">Slot {slot}</span> : isPublic(p) ? "Not shown" : "Not public"}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex justify-end gap-1">
                                            {isPublic(p) && (
                                                <a href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" aria-label="View page" title="View page" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-text hover:border-border-strong hover:text-text">
                                                    <FiArrowUpRight size={14} />
                                                </a>
                                            )}
                                            <Link href={`/dashboard/projects/edit/${p.id}`} aria-label="Edit" title="Edit" className="flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-text hover:border-primary/50 hover:text-primary">
                                                <FaEdit size={13} />
                                            </Link>
                                            <RowButton label="Delete" danger onClick={() => handleDelete(p)}><FaTrash size={12} /></RowButton>
                                        </div>
                                    </td>
                                </motion.tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}

/** Rank number you can type into; Enter or leaving the field moves the project. */
function RankInput({ value, max, disabled, onCommit }: { value: number; max: number; disabled?: boolean; onCommit: (rank: number) => void }) {
    const [draft, setDraft] = useState(String(value))
    const commit = () => {
        const n = parseInt(draft, 10)
        if (Number.isFinite(n) && n !== value) onCommit(Math.max(1, Math.min(max, n)))
        else setDraft(String(value))
    }
    return (
        <input
            type="number"
            min={1}
            max={max}
            value={draft}
            disabled={disabled}
            aria-label="Rank"
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => e.key === "Enter" && (e.currentTarget as HTMLInputElement).blur()}
            className="h-9 w-12 rounded-lg border border-border bg-soft text-center text-sm tabular-nums text-text [appearance:textfield] focus:border-primary/60 focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:opacity-40 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
    )
}

function RowButton({ label, onClick, disabled, danger, children }: {
    label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode
}) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            disabled={disabled}
            onClick={onClick}
            className={cn(
                "flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-text transition-colors hover:border-border-strong hover:text-text disabled:opacity-30",
                danger && "hover:border-destructive/50 hover:text-destructive"
            )}
        >
            {children}
        </button>
    )
}

export default ProjectTable
