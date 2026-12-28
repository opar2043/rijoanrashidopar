export const dynamic = "force-dynamic";
import React from 'react'
import BlogGallery from '@/components/Public/BlogGallery'
import { blogApi } from '@/service/blog'
import { BLOGS } from '@/service/type';
import SectionHeading from '@/components/motion/SectionHeading'
import HeroArcGlow from '@/components/effects/HeroArcGlow'

export default async function BlogsPage() {
  const blogsData = (await blogApi.getBlogs()) as { data?: { blogs?: BLOGS[] } | BLOGS[] } | undefined;
  const payload = blogsData?.data;
  const blogs: BLOGS[] = Array.isArray(payload) ? payload : payload?.blogs || [];

  return (
    <div className="relative isolate">
      <HeroArcGlow />
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-20 pb-24 space-y-14">
        <SectionHeading
          as="h1"
          eyebrow="Blog"
          title="My achievement"
          focus="story"
          description="Sharing my journey, experiences, and technical milestones throughout my career."
        />

        {/* Blog Cards — Grid / List toggle */}
        <BlogGallery blogs={blogs} />

        {blogs.length === 0 && (
          <div className="rounded-2xl border border-border bg-elevated py-20 text-center text-[15px] text-muted-text">
            No stories shared yet. Check back soon!
          </div>
        )}
      </div>
    </div>
  )
}
