import { useRef, useState, type FocusEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import {
  motion,
  useMotionValue,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { services } from "@/lib/studio";
import { clamp, useMeasure, useSceneMotion, useScrub } from "./scene";

const images: Record<string, { src: string; alt: string }> = {
  web: { src: "/projects/climate-lab.jpg", alt: "Dashboard Climate Lab" },
  ai: {
    src: "/projects/license-vision.webp",
    alt: "Kết quả nhận diện biển số xe",
  },
  mobile: { src: "/projects/sellerpilot.jpg", alt: "Ứng dụng SellerPilot" },
  iot: { src: "/projects/smart-fridge.webp", alt: "Dashboard Smart Fridge" },
};

const heading = (
  <div className="cine-reel-heading">
    <h2>Dịch vụ</h2>
    <Link to="/dich-vu">
      Xem chi tiết dịch vụ <ArrowUpRight size={17} />
    </Link>
  </div>
);

/** Scrolling down moves the service cards sideways, like a strip of film. */
export function ServiceReel() {
  const pinned = useSceneMotion(801);
  return pinned ? (
    <PinnedReel />
  ) : (
    <div className="cine-services-flow">
      <div className="cine-container">{heading}</div>
      <div className="cine-strip is-swipe" data-lenis-prevent-wheel>
        {services.map((service) => (
          <ServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
}

function PinnedReel() {
  const track = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  useMeasure(track, () => {
    if (strip.current)
      setDistance(
        Math.max(0, strip.current.scrollWidth - window.innerWidth),
      );
  });
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const x = useScrub(scrollYProgress, [0.05, 0.95], [0, -distance]);
  // Tabbing into a card that is still off screen scrolls it into place.
  function reveal(event: FocusEvent, index: number) {
    const element = track.current;
    if (!element || !event.target.matches(":focus-visible")) return;
    const top = element.getBoundingClientRect().top + window.scrollY;
    const length = element.offsetHeight - window.innerHeight;
    const progress = 0.05 + (0.9 * index) / (services.length - 1);
    window.scrollTo({ top: top + length * progress, behavior: "instant" });
  }
  return (
    <div
      ref={track}
      className="cine-services-track"
      style={{ height: `calc(100svh + ${Math.round(distance * 0.95)}px)` }}
    >
      <div className="cine-pin cine-services-pin">
        <div className="cine-container">{heading}</div>
        <motion.div ref={strip} className="cine-strip" style={{ x }}>
          {services.map((service, index) => (
            <ServiceCard
              key={service.id}
              service={service}
              progress={scrollYProgress}
              index={index}
              onFocus={(event) => reveal(event, index)}
            />
          ))}
        </motion.div>
        <div className="cine-container">
          <div className="cine-strip-progress" aria-hidden="true">
            <motion.span style={{ scaleX: scrollYProgress }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function ServiceCard({
  service,
  progress,
  index = 0,
  onFocus,
}: {
  service: (typeof services)[number];
  progress?: MotionValue<number>;
  index?: number;
  onFocus?: (event: FocusEvent) => void;
}) {
  const image = images[service.id];
  const still = useMotionValue(0);
  const center = 0.05 + (0.9 * index) / (services.length - 1);
  // Negative while the card is still on the right.
  const turn = useTransform(progress ?? still, (value) =>
    progress ? clamp((value - center) * 3.4, -1, 1) : 0,
  );
  const rotateY = useTransform(turn, (value) => value * 26);
  const z = useTransform(turn, (value) => Math.abs(value) * -170);
  return (
    <motion.article
      className="cine-service"
      onFocus={onFocus}
      style={progress ? { rotateY, z } : undefined}
    >
      <div className="cine-service-copy">
        <h3>{service.short}</h3>
        <p>{service.description}</p>
        <ul>
          {service.deliverables.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="cine-service-foot">
          <span>{service.technologies.join(", ")}</span>
          <Link to={`/lien-he?service=${service.id}`}>
            Trao đổi yêu cầu <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
      <div className="cine-service-image">
        {progress ? (
          <DriftingImage {...image} progress={progress} index={index} />
        ) : (
          <img src={image.src} alt={image.alt} loading="lazy" />
        )}
      </div>
    </motion.article>
  );
}

/** Moves slightly against the strip, which gives the card its depth. */
function DriftingImage({
  src,
  alt,
  progress,
  index,
}: {
  src: string;
  alt: string;
  progress: MotionValue<number>;
  index: number;
}) {
  const center = index / (services.length - 1);
  const x = useScrub(
    progress,
    [center - 0.4, center + 0.4],
    ["-9%", "9%"],
  );
  return (
    <motion.img
      className="is-drifting"
      src={src}
      alt={alt}
      loading="lazy"
      style={{ x }}
    />
  );
}
