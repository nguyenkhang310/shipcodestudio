import { ArrowUpRight } from "lucide-react";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { repositoryUrl, type Project } from "@/lib/projects";
import { Film } from "./Film";

export const projectImageAlt = (project: Project) =>
  project.imageKind === "illustration"
    ? `Ảnh giới thiệu ${project.name}`
    : `Hình từ repository ${project.repo}`;

/** Body of the project dialog. Render it inside a `Dialog`. */
export function ProjectDialog({ project }: { project: Project }) {
  return (
    <DialogContent className="project-dialog">
      <DialogHeader>
        <span className="eyebrow">{project.category}</span>
        <DialogTitle>{project.name}</DialogTitle>
        <DialogDescription>{project.description}</DialogDescription>
      </DialogHeader>
      {project.video ? (
        <Film
          eager
          src={project.video}
          poster={project.image}
          title={project.name}
        />
      ) : (
        <img
          className="case-dialog-image"
          src={project.image}
          alt={projectImageAlt(project)}
        />
      )}
      {project.result && <p className="case-result">{project.result}</p>}
      <p className="case-note">{project.note}</p>
      <div className="tag-list">
        {project.stack.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
      <div className="case-dialog-links">
        <a
          className="pill-button"
          href={repositoryUrl(project)}
          target="_blank"
          rel="noreferrer"
        >
          Xem mã nguồn <ArrowUpRight size={16} />
        </a>
        {project.demo && (
          <a
            className="text-link"
            href={project.demo}
            target="_blank"
            rel="noreferrer"
          >
            {project.demoLabel ?? "Mở sản phẩm"} <ArrowUpRight size={15} />
          </a>
        )}
      </div>
    </DialogContent>
  );
}
