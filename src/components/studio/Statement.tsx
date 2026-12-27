import { useRef } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { codeSign, galaxy, lattice, phone, scattered } from "./dust";
import { DustField } from "./DustField";
import { clamp, dwell, useSceneMotion } from "./scene";

/** What happens at each step; the dust takes the matching shape. */
const lines = [
  "Bạn mang đến ý tưởng, đề cương hoặc một bài toán cần giải.",
  "ShipCODE chốt phạm vi trước khi làm.",
  "Bản chạy thử được gửi theo từng mốc để bạn góp ý.",
  "Cuối cùng là mã nguồn, kèm hướng dẫn cài đặt.",
];

/** Dust gathers into an idea, a scope, a working app and its source code. */
export function Statement() {
  const pinned = useSceneMotion();
  return (
    <section className="cine-statement" aria-label="Cách ShipCODE làm việc">
      {pinned ? (
        <Gathering />
      ) : (
        <div className="cine-statement-still">
          {lines.map((line) => (
            <p key={line}>{line}</p>
          ))}
        </div>
      )}
    </section>
  );
}

const compact = (frame: HTMLElement) => frame.clientWidth <= 800;

function Gathering() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start 80%", "end end"],
  });
  // 0 is loose dust, then one stop for each line.
  const position = useTransform(scrollYProgress, (value) =>
    dwell(value * lines.length, 0.42),
  );
  return (
    <div ref={track} className="cine-statement-track">
      <div className="cine-pin">
        <DustField
          position={position}
          shapes={(count, frame) => {
            const { clientWidth: width, clientHeight: height } = frame;
            const size = compact(frame)
              ? Math.min(width * 0.36, height * 0.2)
              : Math.min(width * 0.21, height * 0.33);
            return [
              scattered(count, width, height),
              galaxy(count, size * 1.05),
              lattice(count, size),
              phone(count, size * 1.08),
              codeSign(count, size * 0.92),
            ];
          }}
          center={(frame) =>
            compact(frame)
              ? [0, -frame.clientHeight * 0.17]
              : [frame.clientWidth * 0.235, frame.clientHeight * 0.03]
          }
          sway={0.55}
          swirl={150}
          burst={420}
        />
        {lines.map((line, index) => (
          <Line key={line} index={index} position={position}>
            {line}
          </Line>
        ))}
      </div>
    </div>
  );
}

type Placed = { index: number; position: MotionValue<number> };

function Line({ children, index, position }: Placed & { children: string }) {
  // -1 a full step before this line's turn, 0 while it rests.
  const turn = useTransform(position, (value) => value - index - 1);
  const words = children.split(" ");
  const visibility = useTransform(turn, (value) =>
    Math.abs(value) < 0.62 ? "visible" : "hidden",
  );
  return (
    <motion.p className="cine-statement-line" style={{ visibility }}>
      {words.map((word, order) => (
        <Word key={order} order={order / words.length} turn={turn}>
          {word}
        </Word>
      ))}
    </motion.p>
  );
}

/** Rises into place one after another, then leaves the same way. */
function Word({
  children,
  order,
  turn,
}: {
  children: string;
  order: number;
  turn: MotionValue<number>;
}) {
  const shown = (value: number) =>
    value < 0
      ? clamp((value + 0.52 - order * 0.26) / 0.24)
      : 1 - clamp((value - 0.04 - order * 0.2) / 0.22);
  const opacity = useTransform(turn, shown);
  const y = useTransform(
    turn,
    (value) => (1 - shown(value)) * (value < 0 ? 54 : -46),
  );
  return (
    <>
      <motion.span style={{ opacity, y }}>{children}</motion.span>{" "}
    </>
  );
}
