export const dynamic = "force-dynamic";
import Link from "next/link"
import { FaArrowLeft } from "react-icons/fa"
import ProjectDetail from "@/components/Public/ProjectDetail"
import { projectApi } from "@/service/projects"
import { canEmbed, isPreviewableUrl } from "@/lib/embed"

// The URL segment is the project's slug (old /projects/<mongo id> links still resolve).
export default async function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params
    let data = null
    try {
        data = await projectApi.getProjectBySlug(id)
    } catch (error) {
        console.error("Failed to load project:", error)
    }

    if (!data) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center px-6">
                <div className="space-y-5 text-center">
                    <span className="eyebrow-pill">404</span>
                    <h1 className="text-4xl font-light tracking-[-0.02em] text-text">
                        Project <span className="italic text-accent-gradient">not found</span>
                    </h1>
                    <Link href="/projects" className="btn-ghost">
                        <FaArrowLeft size={11} /> Back to projects
                    </Link>
                </div>
            </div>
        )
    }

    const liveUrl = data.project.liveUrl
    const previewable = isPreviewableUrl(liveUrl)
    const embeddable = previewable ? await canEmbed(liveUrl) : false

    return <ProjectDetail data={data} previewable={previewable} embeddable={embeddable} />
}
