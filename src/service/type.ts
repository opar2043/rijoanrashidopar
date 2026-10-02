export type PROJECT_LINK = {
  name: string;
  url: string;
};

export type PROJECT = {
  id: string;
  name: string;
  project: string;
  github: string;
  description: string;
  project_link: string;
  plan: string;
  photo: string;
  tech: string[];
  links?: PROJECT_LINK[];
  createdAt?: string;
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
