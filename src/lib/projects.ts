import { PROJECT } from "@/service/type";

/**
 * Timestamp used to order projects newest first.
 * Prefers `createdAt`, falls back to the ObjectId timestamp so older
 * documents (without createdAt) still sort correctly.
 */
export function projectTimestamp(project: PROJECT): number {
    if (project.createdAt) {
        const created = new Date(project.createdAt).getTime();
        if (!Number.isNaN(created)) return created;
    }

    const id = project.id || (project as { _id?: string })._id;
    if (typeof id === "string" && /^[a-f\d]{24}$/i.test(id)) {
        return parseInt(id.slice(0, 8), 16);
    }

    return 0;
}

/**
 * Sorts projects newest first without mutating the source array.
 */
export function sortProjectsByNewest<T extends PROJECT>(projects: T[]): T[] {
    return [...projects].sort((a, b) => projectTimestamp(b) - projectTimestamp(a));
}