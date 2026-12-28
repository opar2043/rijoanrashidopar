import ProjectTable from "@/components/Dashboard/ProjectTable";
import Link from "next/link";
import { FaPlus } from "react-icons/fa";

const ProjectsPage = () => {
  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-light tracking-[-0.02em] text-text md:text-4xl">
            Your <span className="italic text-accent-gradient">projects</span>
          </h1>
          <p className="text-[15px] text-muted-text">Set the rank and pin projects to the homepage. Drafts and hidden projects are only visible here.</p>
        </div>
        <Link href="/dashboard/projects/add" className="btn-primary">
          <FaPlus size={12} /> <span className="hidden sm:inline">Add project</span><span className="sm:hidden">Add</span>
        </Link>
      </div>

      <ProjectTable />
    </div>
  );
};

export default ProjectsPage;
