import type { ReactNode } from "react";

/** Headline lines that swing up from behind an edge when their scene starts. */
export function Lines({ lines }: { lines: [ReactNode, ReactNode?] }) {
  const [first, second] = lines;
  return (
    <>
      <span className="ln">
        <span>{first}</span>
      </span>{" "}
      {second && (
        <span className="ln">
          <span>
            <em>{second}</em>
          </span>
        </span>
      )}
    </>
  );
}
