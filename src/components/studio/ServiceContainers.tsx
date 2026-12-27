import { useRef, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { services } from "@/lib/studio";
import { useSceneMotion, useScrub } from "./scene";

const PAINT: Record<string, { color: string; label: string }> = {
  web: { color: "#1f5698", label: "Web" },
  ai: { color: "#2f3947", label: "AI" },
  mobile: { color: "#122f5e", label: "App" },
  iot: { color: "#c85f12", label: "IoT" },
};

/** Each service is a shipping container whose doors open as it scrolls in. */
export function ServiceContainers() {
  return (
    <div className="containers">
      {services.map((service) => (
        <Container key={service.id} service={service} />
      ))}
    </div>
  );
}

function Container({ service }: { service: (typeof services)[number] }) {
  const target = useRef<HTMLElement>(null);
  const live = useSceneMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start 92%", "start 34%"],
  });
  const left = useScrub(scrollYProgress, [0.12, 1], [0, -95]);
  const right = useScrub(scrollYProgress, [0.2, 1], [0, 95]);
  const { color, label } = PAINT[service.id];
  return (
    <article
      ref={target}
      className="container-box"
      style={{ "--steel": color } as CSSProperties}
    >
      <div className="container-inside">
        <h3>{service.name}</h3>
        <p>{service.description}</p>
        <ul>
          {service.deliverables.map((item) => (
            <li key={item}>
              <Check size={18} strokeWidth={3} />
              {item}
            </li>
          ))}
        </ul>
        <p className="container-stack">{service.technologies.join(", ")}</p>
        <Link className="cta" to={`/lien-he?service=${service.id}`}>
          Trao đổi yêu cầu <ArrowUpRight size={18} />
        </Link>
      </div>
      {live && (
        <div className="container-doors" aria-hidden="true">
          <motion.div style={{ rotateY: left }}>
            <span>{label}</span>
            <i />
          </motion.div>
          <motion.div style={{ rotateY: right }}>
            <span>{label}</span>
            <i />
          </motion.div>
        </div>
      )}
    </article>
  );
}
