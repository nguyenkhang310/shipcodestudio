import { useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
} from "framer-motion";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useScrub } from "./scene";

export const ease = [0.22, 1, 0.36, 1] as const;

/** Plays once when the content enters the screen. */
export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={
        reduced ? { opacity: 0 } : { opacity: 0, y: 44, filter: "blur(10px)" }
      }
      whileInView={
        reduced ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }
      }
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduced ? 0 : 0.95, delay, ease }}
    >
      {children}
    </motion.div>
  );
}

/** Follows the scroll position: rises `distance` px and settles at mid-screen. */
export function Rise({
  children,
  className = "",
  distance = 120,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
}) {
  const target = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "start 55%"],
  });
  // Stacked cards on narrow screens only need a small offset between them.
  const compact = useMediaQuery("(max-width: 1000px)");
  const y = useScrub(
    scrollYProgress,
    [0, 1],
    [compact ? Math.min(distance, 60) : distance, 0],
  );
  const opacity = useScrub(scrollYProgress, [0, 0.45], [0, 1]);
  return (
    <div ref={target} className={className}>
      <motion.div
        className="rise-content"
        style={reduced ? undefined : { y, opacity }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/** Section title that pulls into focus as it is scrolled up the screen. */
export function SceneTitle({
  title,
  children,
}: {
  title: ReactNode;
  children?: ReactNode;
}) {
  const target = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start end", "start 45%"],
  });
  const scale = useScrub(scrollYProgress, [0, 1], [1.3, 1]);
  const opacity = useScrub(scrollYProgress, [0.1, 0.75], [0, 1]);
  const y = useScrub(scrollYProgress, [0, 1], [90, 0]);
  return (
    <div ref={target} className="cine-title">
      <motion.div style={reduced ? undefined : { y }}>
        <motion.h2 style={reduced ? undefined : { scale, opacity }}>
          {title}
        </motion.h2>
        {children && <Reveal className="cine-title-note">{children}</Reveal>}
      </motion.div>
    </div>
  );
}
