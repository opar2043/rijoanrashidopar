"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProjectForm from "./ProjectForm";
import { projectApi } from "@/service/projects";
import { apiErrorMessage } from "@/service/api";
import type { PROJECT } from "@/service/type";

/** Loads the project with the admin token (drafts included), then shows the form. */
const EditProjects = ({ id }: { id: string }) => {
  const [project, setProject] = useState<PROJECT | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    projectApi
      .adminGet(id)
      .then(setProject)
      .catch((e) => setError(apiErrorMessage(e, "Project not found")));
  }, [id]);

  if (error) {
    return (
      <div className="space-y-4 rounded-xl border border-border bg-elevated p-10 text-center">
        <p className="text-muted-text">{error}</p>
        <Link href="/dashboard/projects" className="btn-ghost">Back to projects</Link>
      </div>
    );
  }
  if (!project) {
    return <div className="h-96 animate-pulse rounded-xl border border-border bg-elevated" />;
  }
  return <ProjectForm initial={project} />;
};

export default EditProjects;
