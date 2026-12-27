import { useState } from "react";
import { motion } from "framer-motion";
import { projects, projectFilters } from "@/lib/projects";
import { ProjectCard } from "./ProjectCard";

export function ProjectCatalog() {
  const [filter, setFilter] = useState<string>("all");
  const visible = projects.filter(
    (project) => filter === "all" || project.type === filter,
  );
  return (
    <div className="project-catalog">
      <div className="catalog-filters" role="group" aria-label="Lọc dự án">
        {projectFilters.map((item) => (
          <button
            key={item.id}
            aria-pressed={filter === item.id}
            onClick={() => setFilter(item.id)}
          >
            {item.name}
            <span>
              {item.id === "all"
                ? projects.length
                : projects.filter((project) => project.type === item.id).length}
            </span>
          </button>
        ))}
      </div>
      <div className="repository-grid">
        {visible.map((project) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.05 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <ProjectCard project={project} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
