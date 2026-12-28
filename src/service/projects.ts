import api from "./api"
import type { PROJECT, PROJECT_DETAIL, PROJECT_INPUT, PROJECT_LITE } from "./type"

// The site must work with both the new server (normalized API shape, /projects/slug/:slug)
// and the older deployed server (raw Mongo documents, no slug route). These helpers
// normalize whatever comes back into the PROJECT shape.

type RawProject = Partial<PROJECT> & { _id?: string; [key: string]: unknown }

const CATEGORY_FIXES: Record<string, string> = {
    "web devoploment": "Web Development",
    "web devolopment": "Web Development",
    "web developement": "Web Development",
}

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "")

const slugify = (v: string) =>
    v
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/&/g, " and ")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 80)

const isImageUrl = (url: string) => {
    try {
        const u = new URL(url)
        return (u.hostname === "res.cloudinary.com" && u.pathname.includes("/image/")) ||
            /\.(png|jpe?g|webp|gif|avif|svg)$/i.test(u.pathname)
    } catch {
        return false
    }
}

export function normalizeProject(raw: RawProject): PROJECT {
    const title = str(raw.title) || str(raw.project)
    const rawCategory = str(raw.category) || "Web Development"
    const category = CATEGORY_FIXES[rawCategory.toLowerCase()] || rawCategory
    const technologies = Array.isArray(raw.technologies) ? raw.technologies : Array.isArray(raw.tech) ? raw.tech : []
    return {
        id: String(raw.id || raw._id || ""),
        title,
        slug: str(raw.slug) || slugify(title),
        category,
        categorySlug: slugify(category),
        shortDescription: str(raw.shortDescription),
        description: typeof raw.description === "string" ? raw.description : "",
        coverImage: str(raw.coverImage) || str(raw.photo),
        coverImagePublicId: str(raw.coverImagePublicId),
        screenshots: (Array.isArray(raw.screenshots) ? raw.screenshots : [])
            .filter((s) => s && typeof s.url === "string" && isImageUrl(s.url))
            .map((s) => ({ url: s.url, publicId: s.publicId || "", caption: s.caption || "" })),
        liveUrl: str(raw.liveUrl) || str(raw.project_link),
        githubUrl: str(raw.githubUrl) || str(raw.github),
        technologies: technologies.map((t) => String(t)).filter(Boolean),
        clientName: str(raw.clientName),
        resultSummary: str(raw.resultSummary),
        featured: raw.featured === true,
        status: raw.status === "draft" ? "draft" : "published",
        isVisible: raw.isVisible !== false,
        order: typeof raw.order === "number" && Number.isFinite(raw.order) ? raw.order : 1000,
        createdAt: (raw.createdAt as string) || null,
        updatedAt: (raw.updatedAt as string) || null,
    }
}

const isPublic = (p: PROJECT) => p.status === "published" && p.isVisible

/** Lower `order` first, then newest first (same rule as the server). */
const sortProjects = (list: PROJECT[]) =>
    [...list].sort((a, b) =>
        a.order !== b.order ? a.order - b.order : new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    )

const statusOf = (error: unknown) => (error as { response?: { status?: number } })?.response?.status

// ---------- Public (published + visible only) ----------

const getAllProjects = async (): Promise<PROJECT[]> => {
    const response = await api.get(`/projects`)
    const list: RawProject[] = Array.isArray(response.data) ? response.data : response.data?.data || []
    return sortProjects(list.map(normalizeProject).filter(isPublic))
}

/** Accepts a slug or a Mongo id, so old /projects/<id> links keep working. */
const getProjectBySlug = async (slug: string): Promise<PROJECT_DETAIL | null> => {
    try {
        const response = await api.get(`/projects/slug/${encodeURIComponent(slug)}`)
        const data = response.data as PROJECT_DETAIL
        return { ...data, project: normalizeProject(data.project as RawProject) }
    } catch (error) {
        // 404 can mean "no such project" or "server without the slug route":
        // fall back to the list either way.
        if (statusOf(error) !== 404) throw error
    }

    const list = await getAllProjects()
    const index = list.findIndex((p) => p.slug === slug || p.id === slug)
    if (index === -1) return null
    const project = list[index]
    const lite = (p?: PROJECT): PROJECT_LITE | null =>
        p ? { id: p.id, title: p.title, slug: p.slug, category: p.category, coverImage: p.coverImage } : null
    return {
        project,
        prev: lite(list[index - 1]),
        next: lite(list[index + 1]),
        related: list
            .filter((p) => p.id !== project.id && p.categorySlug === project.categorySlug)
            .slice(0, 3)
            .map((p) => ({ ...lite(p)!, shortDescription: p.shortDescription, categorySlug: p.categorySlug, resultSummary: p.resultSummary })),
    }
}

// ---------- Admin (browser only: needs the admin's token; new server only) ----------

const adminList = async (): Promise<PROJECT[]> => ((await api.get(`/admin/projects`)).data as RawProject[]).map(normalizeProject)
const adminGet = async (id: string): Promise<PROJECT> => normalizeProject((await api.get(`/admin/projects/${id}`)).data)
const adminMeta = async (): Promise<{ categories: string[] }> => (await api.get(`/admin/projects/meta`)).data
const createProject = async (data: Partial<PROJECT_INPUT>): Promise<PROJECT> =>
    normalizeProject((await api.post(`/admin/projects`, data)).data)
const updateProject = async (id: string, data: Partial<PROJECT_INPUT>): Promise<PROJECT> =>
    normalizeProject((await api.patch(`/admin/projects/${id}`, data)).data)
const deleteProject = async (id: string) => (await api.delete(`/admin/projects/${id}`)).data
const reorderProjects = async (ids: string[]) => (await api.patch(`/admin/projects/reorder`, { ids })).data

export const projectApi = {
    getAllProjects,
    getProjectBySlug,
    adminList,
    adminGet,
    adminMeta,
    createProject,
    updateProject,
    deleteProject,
    reorderProjects,
}
