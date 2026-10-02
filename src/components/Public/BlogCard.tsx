"use client"

import React from 'react'
import { motion } from 'framer-motion'
import { FaCalendarAlt, FaArrowRight } from 'react-icons/fa'
import { BLOGS } from '@/service/type'
import Link from 'next/link'

export type BlogCardVariant = 'list' | 'grid'

interface BlogCardProps {
    blog: BLOGS
    variant?: BlogCardVariant
    index?: number
}

const BlogCard = ({ blog, variant = 'list', index = 0 }: BlogCardProps) => {
    const blogId = blog.id || (blog as any)._id

    const content = (
        <>
            {/* Date + read link */}
            <div className="pt-6 mt-auto flex items-center justify-between gap-4 border-t border-white/5">
                <div className="flex items-center gap-3">
                    <FaCalendarAlt className="text-sm text-white/40" />
                    <span className="text-[10px] font-black tracking-[0.3em] text-white/40">{blog.date}</span>
                </div>

                <Link
                    href={`/blogs/${blogId}`}
                    className="relative z-20 flex items-center gap-2 text-xs font-black uppercase tracking-[0.3em] text-white group-hover:text-primary transition-colors duration-300"
                >
                    Read Story <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
            </div>
        </>
    )

    if (variant === 'grid') {
        return (
            <motion.article
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -4 }}
                className="group relative flex flex-col bg-white/[0.01] border border-white/5 rounded-sm overflow-hidden hover:bg-white/[0.03] hover:border-white/10 transition-all duration-500 shadow-xl hover:shadow-primary/5"
            >
                {/* Full-card click overlay */}
                <Link
                    href={`/blogs/${blogId}`}
                    className="absolute inset-0 z-10 focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2"
                    aria-label={`Read ${blog.title}`}
                />

                <div className="relative aspect-16/10 overflow-hidden bg-[#0A0A0A]">
                    <img
                        src={blog.image}
                        alt={blog.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-85 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>

                <div className="relative flex flex-col flex-1 p-6 space-y-3">
                    <h3 className="text-base md:text-lg font-black text-white group-hover:text-primary transition-colors duration-300 leading-tight tracking-tight uppercase line-clamp-2">
                        {blog.title}
                    </h3>

                    <p className="text-white/60 text-sm leading-relaxed line-clamp-3 group-hover:text-white/80 transition-colors duration-300">
                        {blog.description}
                    </p>

                    {content}
                </div>

                <span className="absolute bottom-0 left-0 h-[2px] w-0 bg-primary group-hover:w-full transition-all duration-500 ease-out z-20" />
            </motion.article>
        )
    }

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="group relative bg-white/[0.01] border border-white/5 rounded-md overflow-hidden hover:bg-white/[0.03] hover:border-white/10 transition-all duration-500 shadow-xl hover:shadow-primary/5"
        >
            <div className="flex flex-col md:flex-row items-stretch h-full">
                {/* Left Side: Image */}
                <div className="md:w-1/3 relative min-h-[250px] overflow-hidden">
                    <img
                        src={blog.image}
                        alt={blog.title}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#0A0A0A]/50 hidden md:block" />
                </div>

                {/* Right Side: Content */}
                <div className="flex-1 p-8 flex flex-col justify-between">
                    <div className="space-y-4">
                        <div className="space-y-2">
                            <Link
                                href={`/blogs/${blogId}`}
                                className="block focus-visible:outline-2 focus-visible:outline-primary"
                            >
                                <h3 className="text-xl md:text-2xl font-black text-white group-hover:text-primary transition-colors duration-300 leading-tight tracking-tight uppercase line-clamp-2">
                                    {blog.title}
                                </h3>
                            </Link>
                        </div>

                        <p className="text-white/60 text-base leading-relaxed line-clamp-3 group-hover:text-white/80 transition-colors duration-300">
                            {blog.description}
                        </p>
                    </div>

                    {content}
                </div>
            </div>

            {/* Subtle Hover Effect Overlay */}
            <div className="absolute inset-0 border-2 border-white/0 group-hover:border-primary/10 rounded-2xl transition-all duration-500 pointer-events-none" />
        </motion.div>
    )
}

export default BlogCard