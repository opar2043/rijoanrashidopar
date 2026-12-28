import type { PROJECT } from "@/service/type";

/** How many project cards the home page shows. */
export const HOME_PROJECT_LIMIT = 6;

/**
 * The projects the home page shows, in order. Used by both the home page and
 * the dashboard preview, so they always agree.
 * 1. Projects marked "Show on homepage" (featured), in rank order.
 * 2. Any free slots are filled by the next projects in rank order.
 * `projects` must already be in rank order and contain only public projects.
 */
export function homepageProjects(projects: PROJECT[], limit = HOME_PROJECT_LIMIT): PROJECT[] {
  const pinned = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  return [...pinned, ...rest].slice(0, limit);
}
