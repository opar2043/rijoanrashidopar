import { blogApi } from '@/service/blog'
import BlogCard from '../Public/BlogCard'
import type { BLOGS } from '@/service/type'
import SplitHeading from '@/components/motion/SplitHeading'

const HomeBlogs = async () => {
    let blogs: BLOGS[] = []
    try {
        const response = (await blogApi.getBlogs()) as { data?: { blogs?: BLOGS[] } | BLOGS[] } | undefined
        const payload = response?.data
        blogs = Array.isArray(payload) ? payload : payload?.blogs || []
    } catch (e) {
        console.error("Failed to fetch blogs:", e)
    }

    const latestBlogs = Array.isArray(blogs) ? [...blogs].reverse().slice(0, 3) : []

    return (
        <section id="blogs" className="relative mx-auto w-full max-w-[1200px] cursor-default space-y-12 border-t border-border px-4 py-24 sm:px-6 lg:px-8">
            <SplitHeading
                eyebrow="Read my articles"
                title="Latest from the"
                focus="blog"
                description="Notes on what I build, what I learn, and the milestones along the way."
                stat={blogs.length > 0 ? { value: blogs.length, label: blogs.length === 1 ? "Article" : "Articles" } : undefined}
                action={{ href: "/blogs", label: "View all blogs" }}
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {latestBlogs.length > 0 ? (
                    latestBlogs.map((blog, i) => (
                        <BlogCard key={blog.id || (blog as BLOGS & { _id?: string })._id || i} blog={blog} variant="compact" index={i} />
                    ))
                ) : (
                    <div className="col-span-full py-10 text-center border border-border rounded-2xl">
                        <p className="text-secondary opacity-60 text-sm font-medium tracking-wide">No blogs published yet.</p>
                    </div>
                )}
            </div>
        </section>
    )
}

export default HomeBlogs
