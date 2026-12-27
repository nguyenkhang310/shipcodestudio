import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { contactInfo } from "@/lib/contact";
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

/** The full stop of the wordmark grows until it becomes the contact screen. */
export function FinaleScene({ id }: { id: string }) {
  const pinned = useSceneMotion();
  return (
    <section id={id} className="cine-finale">
      {pinned ? <GrowingStop /> : <Invitation />}
    </section>
  );
}

function GrowingStop() {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const stop = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const centerX = useMotionValue(0);
  const centerY = useMotionValue(0);
  const dot = useMotionValue(10);
  const reach = useMotionValue(2000);
  useMeasure(pin, (element) => {
    if (!stop.current) return;
    const frame = element.getBoundingClientRect();
    const box = stop.current.getBoundingClientRect();
    const x = box.left - frame.left + box.width / 2;
    const y = box.top - frame.top + box.height / 2;
    centerX.set(x);
    centerY.set(y);
    dot.set(box.width / 2);
    reach.set(
      Math.hypot(
        Math.max(x, frame.width - x),
        Math.max(y, frame.height - y),
      ) + 2,
    );
  });
  // Accelerates like an object coming closer.
  const radius = useTransform(
    [scrollYProgress, dot, reach],
    ([value, from, to]: number[]) =>
      from + (to - from) * Math.pow(clamp((value - 0.1) / 0.5), 3),
  );
  const clipPath = useMotionTemplate`circle(${radius}px at ${centerX}px ${centerY}px)`;
  const contentOpacity = useScrub(scrollYProgress, [0.56, 0.76], [0, 1]);
  const contentY = useScrub(scrollYProgress, [0.52, 0.8], [90, 0]);
  const contentScale = useScrub(scrollYProgress, [0.52, 0.8], [0.9, 1]);
  useMotionValueEvent(scrollYProgress, "change", (value) =>
    setOpen(value > 0.6),
  );
  return (
    <div ref={track} className="cine-finale-track">
      <div ref={pin} className="cine-pin cine-finale-pin">
        <p className="cine-wordmark" aria-hidden="true">
          shipcode
          <span ref={stop} />
        </p>
        <motion.div className="cine-flood" style={{ clipPath }}>
          <motion.div
            ref={(element) => {
              if (element) element.inert = !open;
            }}
            style={{ opacity: contentOpacity, y: contentY, scale: contentScale }}
          >
            <Invitation />
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
