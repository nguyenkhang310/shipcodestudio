import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, useScroll } from "framer-motion";
import { ArrowUpRight, Check } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { services } from "@/lib/studio";
import { Deck } from "./Deck";
import { useSceneMotion, useScrub } from "./scene";

const PAINT: Record<string, { color: string; label: string }> = {
  web: { color: "#1f5698", label: "Web" },
  ai: { color: "#2f3947", label: "AI" },
  mobile: { color: "#122f5e", label: "App" },
  iot: { color: "#c85f12", label: "IoT" },
};

/**
 * Each service is a shipping container. On wide screens its doors open as it
 * scrolls in, on phones and tablets when it is swiped to the middle.
 */
export function ServiceContainers() {
  const swiped = useMediaQuery("(max-width: 1000px)");
  const [middle, setMiddle] = useState(0);
  return (
    <Deck
      className="containers"
      label="Chọn dịch vụ"
      names={services.map(({ id }) => PAINT[id].label)}
      onSettle={setMiddle}
    >
      {services.map((service, index) =>
        swiped ? (
          <SwipedContainer
            key={service.id}
            service={service}
            chosen={index === middle}
          />
        ) : (
          <ScrolledContainer key={service.id} service={service} />
        ),
      )}
    </Deck>
  );
}

type Service = (typeof services)[number];

function ScrolledContainer({ service }: { service: Service }) {
  const target = useRef<HTMLElement>(null);
  const live = useSceneMotion();
  const { scrollYProgress } = useScroll({
    target,
    offset: ["start 92%", "start 34%"],
  });
  const left = useScrub(scrollYProgress, [0.12, 1], [0, -95]);
  const right = useScrub(scrollYProgress, [0.2, 1], [0, 95]);
  return (
    <article ref={target} className="container-box" style={paint(service)}>
      <Inside service={service} />
      {live && (
        <div className="container-doors" aria-hidden="true">
          <motion.div style={{ rotateY: left }}>
            <Door service={service} />
          </motion.div>
          <motion.div style={{ rotateY: right }}>
            <Door service={service} />
          </motion.div>
        </div>
      )}
    </article>
  );
}

function SwipedContainer({
  service,
  chosen,
}: {
  service: Service;
  chosen: boolean;
}) {
  const target = useRef<HTMLElement>(null);
  const live = useSceneMotion();
  const seen = useInView(target, { once: true, amount: 0.35 });
  const [open, setOpen] = useState(false);
  // Once open it stays open, so coming back never hides the text again.
  useEffect(() => {
    if (seen && chosen) setOpen(true);
  }, [seen, chosen]);
  return (
    <article
      ref={target}
      className={`container-box ${open ? "is-open" : ""}`}
      style={paint(service)}
    >
      <Inside service={service} />
      {live && (
        <div className="container-doors" aria-hidden="true">
          <div>
            <Door service={service} />
          </div>
          <div>
            <Door service={service} />
          </div>
        </div>
      )}
    </article>
  );
}

const paint = (service: Service) =>
  ({ "--steel": PAINT[service.id].color }) as CSSProperties;

const Door = ({ service }: { service: Service }) => (
  <>
    <span>{PAINT[service.id].label}</span>
    <i />
  </>
);

function Inside({ service }: { service: Service }) {
  return (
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
  );
}
