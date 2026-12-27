import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { contactInfo } from "@/lib/contact";
import { layoutGlyphs, lettering, scattered } from "./dust";
import { DustField } from "./DustField";
import { clamp, useMeasure, useSceneMotion, useScrub } from "./scene";

function Invitation() {
  return (
    <div className="cine-container cine-invitation">
      <h2>Liên hệ thực hiện dự án</h2>
      <p>Tư vấn phạm vi, công nghệ và chi phí thực hiện.</p>
      <div className="cine-actions">
        <Link className="cine-button is-ink" to="/lien-he">
          Gửi yêu cầu <ArrowUpRight size={18} />
        </Link>
        <a
          className="cine-button is-quiet"
          href={`tel:${contactInfo.phoneRaw}`}
        >
          Gọi hoặc nhắn Zalo {contactInfo.phoneDisplay}
        </a>
      </div>
    </div>
  );
}

/**
 * The dust settles into the name, then the camera flies through the letter O
 * and comes out on the contact screen.
 */
export function FinaleScene({ id }: { id: string }) {
  const pinned = useSceneMotion();
  return (
    <section id={id} className="cine-finale">
      {pinned ? <ThroughTheO /> : <Invitation />}
    </section>
  );
}

/** Size of the hole in a letter O, found by looking at how it is painted. */
function measureHole(font: string, size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.ceil(size * 1.4);
  const context = canvas.getContext("2d")!;
  context.font = font;
  const baseline = size * 1.1;
  const advance = context.measureText("O").width;
  context.fillText("O", 0, baseline);
  const { data, width } = context.getImageData(0, 0, canvas.width, canvas.height);
  const inked = (x: number, y: number) =>
    data[(Math.round(y) * width + Math.round(x)) * 4 + 3] > 127;
  const x = advance / 2;
  // Capital letters are roughly 0.7 of the font size tall.
  const y = baseline - size * 0.355;
  const reach = (dx: number, dy: number) => {
    let steps = 0;
    while (steps < size && !inked(x + dx * steps, y + dy * steps)) steps++;
    return steps;
  };
  const [left, right, up, down] = [
    reach(-1, 0),
    reach(1, 0),
    reach(0, -1),
    reach(0, 1),
  ];
  return {
    x: x + (right - left) / 2,
    /** Height of the middle of the hole above the baseline. */
    rise: baseline - (y + (down - up) / 2),
    rx: (left + right) / 2,
    ry: (up + down) / 2,
  };
}

function ThroughTheO() {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const { scrollYProgress: arriving } = useScroll({
    target: track,
    offset: ["start 70%", "start start"],
  });
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const [hole, setHole] = useState({
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
    /** Zoom at which the hole is larger than the screen. */
    reach: 40,
    origin: "50% 50%",
  });
  useMeasure(pin, (frame) => {
    const element = word.current;
    if (!element) return;
    // Measured without the zoom that scrolling may already have applied.
    const applied = element.style.transform;
    element.style.transform = "none";
    const { font, glyphs, width, height } = layoutGlyphs(element, frame);
    const box = element.getBoundingClientRect();
    const origin = frame.getBoundingClientRect();
    element.style.transform = applied;
    const letter = glyphs.find((glyph) => glyph.text === "O");
    if (!letter) return;
    const found = measureHole(
      font,
      parseFloat(getComputedStyle(element).fontSize),
    );
    const x = letter.x + found.x;
    const y = letter.baseline - found.rise;
    setHole({
      x,
      y,
      rx: found.rx,
      ry: found.ry,
      reach:
        Math.hypot(
          Math.max(x, width - x) / found.rx,
          Math.max(y, height - y) / found.ry,
        ) * 1.04,
      origin: `${x - (box.left - origin.left)}px ${y - (box.top - origin.top)}px`,
    });
  });
  // Multiplying evenly feels like a camera moving at a steady speed.
  const zoom = useTransform(scrollYProgress, (value) =>
    Math.pow(hole.reach, Math.pow(clamp((value - 0.14) / 0.5), 1.35)),
  );
  // The opening tucks under the letter, so no gap shows around its edge.
  const clipPath = useTransform(
    zoom,
    (value) =>
      `ellipse(${value * hole.rx * 1.16}px ${value * hole.ry * 1.12}px at ${hole.x}px ${hole.y}px)`,
  );
  const lit = useScrub(scrollYProgress, [0, 0.09], [0, 1]);
  const solid = useScrub(arriving, [0.82, 0.98], [0, 1]);
  const hidden = useTransform(scrollYProgress, (value) =>
    value > 0.66 ? "hidden" : "visible",
  );
  // Loose dust, the name, then loose dust again as the camera moves.
  const position = useTransform([arriving, scrollYProgress], ([a, s]: number[]) =>
    s > 0 ? 1 + clamp((s - 0.1) / 0.4) : clamp(a / 0.92),
  );
  const contentOpacity = useScrub(scrollYProgress, [0.5, 0.7], [0, 1]);
  const contentY = useScrub(scrollYProgress, [0.46, 0.78], [110, 0]);
  const contentScale = useScrub(scrollYProgress, [0.46, 0.78], [0.72, 1]);
  useMotionValueEvent(scrollYProgress, "change", (value) =>
    setOpen(value > 0.58),
  );
  return (
    <div ref={track} className="cine-finale-track">
      <div ref={pin} className="cine-pin cine-finale-pin">
        <DustField
          position={position}
          shapes={(count, frame) => {
            const { clientWidth, clientHeight } = frame;
            const element = word.current!;
            const applied = element.style.transform;
            element.style.transform = "none";
            const name = lettering(count, element, frame);
            element.style.transform = applied;
            return [
              scattered(count, clientWidth, clientHeight),
              name,
              scattered(count, clientWidth * 1.4, clientHeight * 1.4),
            ];
          }}
          strength={(value) =>
            value < 1 ? 1 : 0.5 + clamp((value - 1) * 4) * 0.5
          }
          swirl={150}
          burst={1000}
        />
        <motion.div
          className="cine-flood"
          style={{ clipPath, opacity: lit }}
        >
          <motion.div
            ref={(element) => {
              if (element) element.inert = !open;
            }}
            style={{
              opacity: contentOpacity,
              y: contentY,
              scale: contentScale,
            }}
          >
            <Invitation />
          </motion.div>
        </motion.div>
        <motion.p
          ref={word}
          className="cine-wordmark"
          aria-hidden="true"
          style={{
            scale: zoom,
            transformOrigin: hole.origin,
            opacity: solid,
            visibility: hidden,
          }}
        >
          ShipCODE
        </motion.p>
      </div>
    </div>
  );
}
