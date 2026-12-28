import { projectApi } from '@/service/projects'
import type { PROJECT } from '@/service/type'
import ProjectGallery from '../Public/ProjectGallery'
import ProjectSectionHeader from './ProjectSectionHeader'
import { homepageProjects } from '@/lib/homepage'

const ProjectSection = async () => {
    let projects: PROJECT[] = []
    try {
        projects = await projectApi.getAllProjects()
    } catch (error) {
        console.error("Failed to load projects:", error)
    }
    // Ranked in the dashboard: "Show on homepage" projects first, then by rank.
    const ordered = homepageProjects(projects)

    return (
        <section id="projects" className="py-24 space-y-12 w-full max-w-[1200px] px-4 sm:px-6 lg:px-8 mx-auto border-t border-border">
            <ProjectSectionHeader total={projects.length} />
            <ProjectGallery projects={ordered} showFilters={false} />
        </section>
    )
}

export default ProjectSection
