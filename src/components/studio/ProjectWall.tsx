import { useRef, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { showcase } from "@/lib/showcase";
import { projects, type Project } from "@/lib/studio";
import { Film } from "./Film";
import { ProjectDialog } from "./ProjectDialog";
import { useSceneMotion, useScrub } from "./scene";

interface Tile {
  id: string;
  name: string;
  category: string;
  image: string;
  project?: Project;
}

/** Contest entry without a public repository, so it is not in the catalogue. */
const videoRetrieval = {
  id: "ai-challenge",
  name: "HCMUTE.SHIPCODE",
  category: "AI Challenge TP.HCM 2026",
  description:
    "Hệ thống tìm kiếm và truy xuất video: tìm theo nội dung, hỏi đáp và định vị khoảnh khắc trong video.",
  image: "/projects/ai-challenge-demo.jpg",
  video: "/media/ai-challenge-demo.mp4",
  link: "https://aichallenge.hochiminhcity.gov.vn/",
};

const shown = new Set(showcase.map((item) => item.id));
const others: Tile[] = projects
  .filter((project) => !shown.has(project.id))
  .map((project) => ({ ...project, project }));
const tiles: Tile[] = [...others.slice(0, 2), videoRetrieval, ...others.slice(2)];
const ROWS = 3;
const rows = Array.from({ length: ROWS }, (_, row) =>
  tiles.filter((_tile, index) => index % ROWS === row),
);

/** A leaning wall of project pictures; its rows slide apart with the scroll. */
export function ProjectWall() {
  const live = useSceneMotion();
  const target = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<Tile | null>(null);
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "end start"],
  });
  const rotateX = useScrub(scrollYProgress, [0, 0.5, 1], [46, 14, -10]);
  const rotateZ = useScrub(scrollYProgress, [0, 0.5, 1], [-13, -5, 0]);
  const y = useScrub(scrollYProgress, [0, 0.5, 1], [140, 0, -60]);
  const forward = useScrub(scrollYProgress, [0, 1], ["4%", "-26%"]);
  const backward = useScrub(scrollYProgress, [0, 1], ["-26%", "2%"]);
  return (
    <div ref={target} className={`wall ${live ? "" : "is-flat"}`}>
      <motion.div
        className="wall-plane"
        style={live ? { rotateX, rotateZ, y } : undefined}
      >
        {rows.map((row, index) => (
          <motion.ul
            key={index}
            style={live ? { x: index % 2 ? backward : forward } : undefined}
          >
            {row.map((tile) => (
              <li key={tile.id}>
                <button onClick={() => setOpened(tile)}>
                  <img src={tile.image} alt="" loading="lazy" />
                  <span>
                    <strong>{tile.name}</strong>
                    <small>{tile.category}</small>
                  </span>
                </button>
              </li>
            ))}
          </motion.ul>
        ))}
      </motion.div>
      <Dialog
        open={opened !== null}
        onOpenChange={(open) => !open && setOpened(null)}
      >
        {opened?.project && <ProjectDialog project={opened.project} />}
        {opened && !opened.project && (
          <DialogContent className="project-dialog">
            <DialogHeader>
              <span className="eyebrow">{videoRetrieval.category}</span>
              <DialogTitle>{videoRetrieval.name}</DialogTitle>
              <DialogDescription>{videoRetrieval.description}</DialogDescription>
            </DialogHeader>
            <Film
              eager
              src={videoRetrieval.video}
              poster={videoRetrieval.image}
              title={videoRetrieval.name}
            />
            <a
              className="text-link"
              href={videoRetrieval.link}
              target="_blank"
              rel="noreferrer"
            >
              Thông tin hội thi <ArrowUpRight size={15} />
            </a>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
