"use client"

import React, { useCallback, useSyncExternalStore } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { FaThLarge, FaListUl } from "react-icons/fa"
import BlogCard, { BlogCardVariant } from "./BlogCard"
import { BLOGS } from "@/service/type"

type ViewMode = Extract<BlogCardVariant, "grid" | "list">

interface BlogGalleryProps {
    blogs: BLOGS[]
    defaultView?: ViewMode
}

const STORAGE_KEY = "blog-gallery-view"
const CHANGE_EVENT = "blog-gallery-view-change"

const subscribe = (onChange: () => void) => {
    window.addEventListener("storage", onChange)
    window.addEventListener(CHANGE_EVENT, onChange)

    return () => {
        window.removeEventListener("storage", onChange)
        window.removeEventListener(CHANGE_EVENT, onChange)
    }
}

const readStoredView = (): ViewMode | null => {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored === "grid" || stored === "list" ? stored : null
}

const BlogGallery = ({ blogs, defaultView = "grid" }: BlogGalleryProps) => {
    const storedView = useSyncExternalStore(subscribe, readStoredView, () => null)
    const view = storedView ?? defaultView

    const handleViewChange = useCallback((next: ViewMode) => {
        window.localStorage.setItem(STORAGE_KEY, next)
        window.dispatchEvent(new Event(CHANGE_EVENT))
    }, [])

    const toggle: { mode: ViewMode; label: string; icon: typeof FaThLarge }[] = [
        { mode: "grid", label: "Grid", icon: FaThLarge },
        { mode: "list", label: "List", icon: FaListUl },
    ]

    return (
        <div className="space-y-10">
            {/* View switcher */}
            <div className="flex items-center justify-end gap-3">
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 hidden sm:inline">
                    View
                </span>
                <div className="flex items-center gap-1 p-1 border border-white/10 bg-white/[0.02] rounded-sm">
                    {toggle.map(({ mode, label, icon: Icon }) => {
                        const isActive = view === mode
                        return (
                            <button
                                key={mode}
                                type="button"
                                onClick={() => handleViewChange(mode)}
                                aria-pressed={isActive}
                                title={`${label} view`}
                                className={`px-4 py-2 rounded-sm text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 transition-all duration-300 ${
                                    isActive
                                        ? "bg-primary text-white shadow-lg shadow-primary/20"
                                        : "text-secondary hover:text-white"
                                }`}
                            >
                                <Icon className="text-[11px]" />
                                <span className="hidden sm:inline">{label}</span>
                            </button>
                        )
                    })}
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30">
                    {blogs.length} {blogs.length === 1 ? "story" : "stories"}
                </span>
            </div>

            {/* Cards */}
            <AnimatePresence mode="wait" initial={false}>
                <motion.div
                    key={view}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    className={
                        view === "grid"
                            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                            : "grid grid-cols-1 gap-8"
                    }
                >
                    {blogs.map((blog: BLOGS, index: number) => (
                        <BlogCard
                            key={blog.id || (blog as any)._id}
                            blog={blog}
                            variant={view}
                            index={index}
                        />
                    ))}
                </motion.div>
            </AnimatePresence>
        </div>
    )
}

export default BlogGallery