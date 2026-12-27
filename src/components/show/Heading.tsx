import { useRef, type ReactNode } from "react";
import { useInView } from "framer-motion";
import { Lines } from "./Lines";

/** Section headline whose lines swing up the first time it is seen. */
export function Heading({
  lines,
  children,
  className = "",
}: {
  lines: [ReactNode, ReactNode?];
  children?: ReactNode;
  className?: string;
}) {
  const target = useRef<HTMLDivElement>(null);
  const seen = useInView(target, { once: true, amount: 0.4 });
  return (
    <div ref={target} className={`heading ${seen ? "is-on" : ""} ${className}`}>
      <h2>
        <Lines lines={lines} />
      </h2>
      {children && <div className="heading-note">{children}</div>}
    </div>
  );
}
