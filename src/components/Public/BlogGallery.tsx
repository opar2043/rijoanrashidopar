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
            <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-faint">
                    {blogs.length} {blogs.length === 1 ? "article" : "articles"}
                </span>
                <div className="flex items-center gap-1 rounded-full border border-border bg-elevated p-1">
                    {toggle.map(({ mode, label, icon: Icon }) => {
                        const isActive = view === mode
                        return (
                            <button
                                key={mode}
                                type="button"
                                onClick={() => handleViewChange(mode)}
                                aria-pressed={isActive}
                                title={`${label} view`}
                                className={`relative flex h-9 items-center gap-2 rounded-full px-4 text-sm transition-colors duration-300 ${
                                    isActive ? "text-primary-foreground" : "text-muted-text hover:text-text"
                                }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="blog-view"
                                        transition={{ type: "spring", stiffness: 400, damping: 34 }}
                                        className="absolute inset-0 rounded-full bg-primary"
                                    />
                                )}
                                <Icon className="relative text-[11px]" />
                                <span className="relative hidden sm:inline">{label}</span>
                            </button>
                        )
                    })}
                </div>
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
                            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                            : "grid grid-cols-1 gap-6"
                    }
                >
                    {blogs.map((blog: BLOGS, index: number) => (
                        <BlogCard
                            key={blog.id || (blog as BLOGS & { _id?: string })._id}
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