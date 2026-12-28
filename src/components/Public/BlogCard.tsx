"use client"

import React from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { FaArrowRight, FaRegCalendar, FaRegClock } from 'react-icons/fa'
import type { BLOGS } from '@/service/type'
import { cn } from '@/lib/utils'
import { EASE_OUT_EXPO } from '@/components/motion/Reveal'

export type BlogCardVariant = 'list' | 'grid' | 'compact'

interface BlogCardProps {
    blog: BLOGS
    variant?: BlogCardVariant
    index?: number
}

/** ~200 words per minute, at least 1 minute. */
const readTime = (text: string) => Math.max(1, Math.round(String(text || '').trim().split(/\s+/).length / 200))

const setSpotlight = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

const BlogCard = ({ blog, variant = 'list', index = 0 }: BlogCardProps) => {
    const blogId = blog.id || (blog as BLOGS & { _id?: string })._id
    const href = `/blogs/${blogId}`
    const minutes = readTime(blog.description)
    const list = variant === 'list'
    const compact = variant === 'compact'

    return (
        <motion.article
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: EASE_OUT_EXPO }}
            onPointerMove={setSpotlight}
            className={cn(
                'spotlight group relative flex h-full overflow-hidden rounded-2xl border border-border bg-elevated bg-[image:var(--card-shimmer)] p-2 transition-[border-color,transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1 hover:border-border-strong hover:shadow-[0_30px_80px_-40px_rgba(198,244,50,0.3)]',
                list ? 'flex-col md:flex-row' : 'flex-col'
            )}
        >
            {/* Image */}
            <div
                className={cn(
                    'relative shrink-0 overflow-hidden rounded-xl bg-soft',
                    list ? 'aspect-[16/10] md:aspect-auto md:w-[42%] md:min-h-[260px]' : compact ? 'aspect-[16/9]' : 'aspect-[16/10]'
                )}
            >
                {blog.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={blog.image}
                        alt={blog.title}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-out-expo group-hover:scale-[1.05]"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-sm text-faint">No image</div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-bg/70 via-bg/0 to-bg/0" />
                {blog.date && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-bg/60 px-2.5 py-1 text-[11px] text-text backdrop-blur-md">
                        <FaRegCalendar size={10} className="text-accent-text" />
                        {blog.date}
                    </span>
                )}
            </div>

            {/* Body */}
            <div className={cn('flex flex-1 flex-col gap-3', list ? 'p-4 md:p-6' : compact ? 'gap-2.5 px-2.5 pb-2.5 pt-3.5' : 'px-3 pb-3 pt-5')}>
                <span className="flex items-center gap-1.5 text-xs text-faint">
                    <FaRegClock size={10} /> {minutes} min read
                </span>
                <h3
                    className={cn(
                        'font-light leading-snug tracking-[-0.02em] text-text transition-colors duration-300 group-hover:text-accent-text line-clamp-2',
                        list ? 'text-xl md:text-2xl' : compact ? 'text-[17px] font-normal' : 'text-xl'
                    )}
                >
                    <Link
                        href={href}
                        className="after:absolute after:inset-0 after:z-10 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-primary"
                    >
                        {blog.title}
                    </Link>
                </h3>
                {blog.description && (
                    <p className={cn('leading-relaxed text-muted-text', compact ? 'line-clamp-2 text-sm' : 'line-clamp-3 text-[15px]')}>{blog.description}</p>
                )}

                <div className={cn('mt-auto flex items-center justify-between gap-3 border-t border-border', compact ? 'pt-3' : 'pt-4')}>
                    <span className={cn('text-text', compact ? 'text-[13px]' : 'text-sm')}>Read article</span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border text-muted-text transition-all duration-300 ease-out-expo group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                        <FaArrowRight size={11} className="transition-transform duration-300 ease-out-expo group-hover:translate-x-0.5" />
                    </span>
                </div>
            </div>
        </motion.article>
    )
}

export default BlogCard
