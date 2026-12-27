import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { Reveal } from "./studio/Motion";
import { useScrub } from "./studio/scene";
export const Page = ({ children }: { children: ReactNode }) => (
  <main id="main-content" className="inner-page">
    {children}
  </main>
);
export const PageHeader = ({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: ReactNode;
  description?: string;
}) => {
  const target = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start start", "end start"],
  });
  // The title sinks away as the content moves over it.
  const y = useScrub(scrollYProgress, [0, 1], [0, 130]);
  const scale = useScrub(scrollYProgress, [0, 1], [1, 0.9]);
  const opacity = useScrub(scrollYProgress, [0.25, 0.85], [1, 0]);
  return (
    <header ref={target} className="page-header container">
      <motion.div
        className="page-header-content"
        style={reduced ? undefined : { y, scale, opacity }}
      >
        <Reveal>
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          {description && <p>{description}</p>}
        </Reveal>
      </motion.div>
    </header>
  );
};
