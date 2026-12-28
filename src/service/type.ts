export type PROJECT_LINK = {
  name: string;
  url: string;
};

export type PROJECT_SCREENSHOT = {
  url: string;
  publicId?: string;
  caption?: string;
};

export type PROJECT_STATUS = "published" | "draft";

/** Project as returned by the API (server/lib/projects.js -> toApi). */
export type PROJECT = {
  id: string;
  title: string;
  slug: string;
  category: string;
  categorySlug: string;
  shortDescription: string;
  description: string;
  coverImage: string;
  coverImagePublicId?: string;
  screenshots: PROJECT_SCREENSHOT[];
  liveUrl: string;
  githubUrl: string;
  technologies: string[];
  clientName: string;
  resultSummary: string;
  featured: boolean;
  status: PROJECT_STATUS;
  isVisible: boolean;
  order: number;
  createdAt?: string | null;
  updatedAt?: string | null;
};

/** Fields the dashboard sends when creating or editing a project. */
export type PROJECT_INPUT = Omit<PROJECT, "id" | "categorySlug" | "createdAt" | "updatedAt">;

export type PROJECT_LITE = Pick<PROJECT, "id" | "title" | "slug" | "category" | "coverImage">;

/** GET /projects/slug/:slug */
export type PROJECT_DETAIL = {
  project: PROJECT;
  prev: PROJECT_LITE | null;
  next: PROJECT_LITE | null;
  related: (PROJECT_LITE & Pick<PROJECT, "shortDescription" | "categorySlug" | "resultSummary">)[];
};

export type EXPERIENCE = {
  _id?: string;
  company: string;
  position: string;
  joinDate: string;
  endDate: string;
  workingNow: boolean;
  details: string;
  responsibilities?: string[] | string;
  projectLinks?: PROJECT_LINK[] | string;
};

export type REVIEW = {
  id: string;
  name: string;
  description: string;
  image: string;
  liveLink: string;
  githubLink: string;
  techStack: string[];
};
export type BLOGS = {
  title: string;
  image: string;
  date: string;
  description: string;
  id: string;
};

export type STATS = {
  usersCount: number;
  projectsCount: number;
  reviewsCount: number;
  blogsCount: number;
};
