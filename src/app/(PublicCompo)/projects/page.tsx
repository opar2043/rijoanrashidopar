export const dynamic = "force-dynamic";
import ProjectGallery from "@/components/Public/ProjectGallery"
import SectionHeading from "@/components/motion/SectionHeading"
import HeroArcGlow from "@/components/effects/HeroArcGlow"
import { projectApi } from "@/service/projects"
import type { PROJECT } from "@/service/type"

export default async function ProjectPage() {
    let projects: PROJECT[] = []
    try {
        projects = await projectApi.getAllProjects()
    } catch (error) {
        console.error("Failed to load projects:", error)
    }

    return (
        <div className="relative isolate">
            <HeroArcGlow />
            <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 pt-20 pb-24 space-y-14">
                <SectionHeading
                    as="h1"
                    eyebrow="Portfolio"
                    title="Selected"
                    focus="projects"
                    description="A showcase of my technical work and software development journey."
                />
                <ProjectGallery projects={projects} />
            </div>
        </div>
    )
}
