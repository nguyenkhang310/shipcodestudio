import { ArrowUpRight, Github } from "lucide-react";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { repositoryUrl, type Project } from "@/lib/projects";
import { ProjectDialog, projectImageAlt } from "./ProjectDialog";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Dialog>
      <article className={`case-study case-${project.id} case-cover`}>
        <DialogTrigger asChild>
          <button
            className="case-media"
            aria-label={`Khám phá ${project.name}`}
          >
            <div className="case-media-inner">
              <img
                className={
                  project.imageKind === "actual"
                    ? "project-source-capture"
                    : "project-photo-cover"
                }
                src={project.image}
                alt={projectImageAlt(project)}
                loading="lazy"
              />
            </div>
            <span className="case-open">
              <ArrowUpRight size={22} />
            </span>
          </button>
        </DialogTrigger>
        <div className="case-caption">
          <div>
            <span className="case-category">{project.category}</span>
            <h3>{project.name}</h3>
            {project.fork && <span className="repo-fork">Fork</span>}
          </div>
          <a
            href={repositoryUrl(project)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Mã nguồn ${project.name} trên GitHub`}
          >
            <Github size={19} />
          </a>
        </div>
        {project.result && <p className="case-result">{project.result}</p>}
        <span className="case-stack">{project.stack.join(" / ")}</span>
      </article>
      <ProjectDialog project={project} />
    </Dialog>
  );
}
