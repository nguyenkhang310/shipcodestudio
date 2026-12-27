import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { projectFigures } from "@/lib/studio";
import { lettering, scattered } from "./dust";
import { DustField } from "./DustField";
import { Reveal } from "./Motion";
import { clamp, dwell, useSceneMotion, useScrub } from "./scene";

type Figure = (typeof projectFigures)[number];

/** Project figures that form out of dust, one grain for many records. */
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

/** 0 while the dust holds a figure, up to 0.5 halfway to the next one. */
const looseness = (position: number) =>
  Math.abs(position - Math.round(position));

function Flight() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start 75%", "end end"],
  });
  // 0 is loose dust, then one stop for each figure.
  const position = useTransform(scrollYProgress, (value) =>
    dwell(value * projectFigures.length, 0.4),
  );
  return (
    <div
      ref={track}
      className="cine-figure-track"
      style={{ height: `${projectFigures.length * 72 + 75}svh` }}
    >
      <div className="cine-pin">
        <DustField
          position={position}
          shapes={(count, frame) => {
            const { clientWidth, clientHeight } = frame;
            const values =
              frame.parentElement!.querySelectorAll<HTMLElement>("strong");
            return [
              scattered(count, clientWidth, clientHeight),
              ...[...values].map((value) => lettering(count, value, frame)),
            ];
          }}
          strength={(value) =>
            value < 0.5 ? 1 : 0.5 + 0.5 * clamp(looseness(value) * 14)
          }
          swirl={170}
          burst={900}
        />
        {projectFigures.map((figure, index) => (
          <FormingFigure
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

function FormingFigure({
  figure,
  index,
  position,
}: {
  figure: Figure;
  index: number;
  position: MotionValue<number>;
}) {
  // Negative while the dust is still on its way, positive once it leaves.
  const turn = useTransform(position, (value) => value - index - 1);
  const solid = useScrub(turn, [-0.05, -0.005, 0.005, 0.05], [0, 1, 1, 0]);
  const opacity = useScrub(turn, [-0.34, -0.1, 0.06, 0.24], [0, 1, 1, 0]);
  const y = useScrub(turn, [-0.34, 0, 0.3], [46, 0, -40]);
  const visibility = useTransform(turn, (value) =>
    Math.abs(value) < 0.4 ? "visible" : "hidden",
  );
  return (
    <motion.div className="cine-figure is-forming" style={{ visibility }}>
      <motion.strong style={{ opacity: solid }}>{figure.value}</motion.strong>
      <motion.div style={{ opacity, y }}>
        <FigureLabel figure={figure} />
      </motion.div>
    </motion.div>
  );
}

function FigureText({ figure }: { figure: Figure }) {
  return (
    <>
      <strong>{figure.value}</strong>
      <FigureLabel figure={figure} />
    </>
  );
}

function FigureLabel({ figure }: { figure: Figure }) {
  return (
    <>
      <p>{figure.label}</p>
      <span>{figure.project}</span>
    </>
  );
}
