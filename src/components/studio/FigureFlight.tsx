import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { projectFigures } from "@/lib/studio";
import { Reveal } from "./Motion";
import { dwell, useSceneMotion, useScrub } from "./scene";

type Figure = (typeof projectFigures)[number];
const last = projectFigures.length - 1;

/** Project figures that travel from the distance past the viewer. */
export function FigureFlight() {
  const pinned = useSceneMotion();
  return (
    <section className="cine-figures" aria-label="Số liệu từ các dự án">
      {pinned ? (
        <Flight />
      ) : (
        <div className="cine-container cine-figure-list">
          {projectFigures.map((figure) => (
            <Reveal key={figure.value} className="cine-figure">
              <FigureText figure={figure} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}

function Flight() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const position = useTransform(scrollYProgress, (value) =>
    dwell(value * last, 0.4),
  );
  return (
    <div
      ref={track}
      className="cine-figure-track"
      style={{ height: `${last * 65 + 125}svh` }}
    >
      <div className="cine-pin">
        {projectFigures.map((figure, index) => (
          <FlyingFigure
            key={figure.value}
            figure={figure}
            index={index}
            position={position}
          />
        ))}
      </div>
    </div>
  );
}

function FlyingFigure({
  figure,
  index,
  position,
}: {
  figure: Figure;
  index: number;
  position: MotionValue<number>;
}) {
  // Negative while still far away, positive once it has passed.
  const depth = useTransform(position, (value) => value - index);
  const scale = useScrub(depth, [-1, 0, 1], [0.35, 1, 3.4]);
  const opacity = useScrub(depth, [-0.75, -0.1, 0.1, 0.6], [0, 1, 1, 0]);
  const visibility = useTransform(depth, (value) =>
    Math.abs(value) < 0.98 ? "visible" : "hidden",
  );
  return (
    <motion.div
      className="cine-figure is-flying"
      style={{ scale, opacity, visibility }}
    >
      <FigureText figure={figure} />
    </motion.div>
  );
}

function FigureText({ figure }: { figure: Figure }) {
  return (
    <>
      <strong>{figure.value}</strong>
      <p>{figure.label}</p>
      <span>{figure.project}</span>
    </>
  );
}
