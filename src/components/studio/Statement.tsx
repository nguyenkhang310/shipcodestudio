import { useRef } from "react";
import {
  motion,
  useScroll,
  type MotionValue,
} from "framer-motion";
import { useSceneMotion, useScrub } from "./scene";

function Word({
  children,
  progress,
  from,
  to,
}: {
  children: string;
  progress: MotionValue<number>;
  from: number;
  to: number;
}) {
  const opacity = useScrub(progress, [from, to], [0.16, 1]);
  return <motion.span style={{ opacity }}>{children} </motion.span>;
}

/** A paragraph that lights up word by word while the screen stays still. */
export function Statement({ text }: { text: string }) {
  const track = useRef<HTMLElement>(null);
  const pinned = useSceneMotion();
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start 45%", "end end"],
  });
  const words = text.split(" ");
  // Leave the last part of the scene fully lit.
  const step = 0.84 / words.length;
  return (
    <section
      ref={track}
      className={pinned ? "cine-statement is-pinned" : "cine-statement"}
      aria-label="Cách ShipCode làm việc"
    >
      <div className="cine-statement-pin">
        <p>
          {pinned
            ? words.map((word, index) => (
                <Word
                  key={index}
                  progress={scrollYProgress}
                  from={index * step}
                  to={(index + 3) * step}
                >
                  {word}
                </Word>
              ))
            : text}
        </p>
      </div>
    </section>
  );
}
