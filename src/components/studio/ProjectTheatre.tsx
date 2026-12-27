import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowUpRight, Github, Info } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useMediaQuery } from "@/hooks/use-media-query";
import { projects, repositoryUrl, type Project } from "@/lib/projects";
import { Film } from "./Film";
import { ProjectDialog } from "./ProjectDialog";
import { Reveal } from "./Motion";
import { clamp, dwell, useSceneMotion, useScrub } from "./scene";
import { useSmoothScroll } from "./SmoothScroll";

type Feature = Pick<
  Project,
  "id" | "name" | "category" | "description" | "image" | "video" | "result"
> & {
  /** Height divided by width, for screenshots taller than the 16:9 screen. */
  tall?: number;
  /** Seconds to skip on first play, for films that open on a black frame. */
  start?: number;
  link: { href: string; label: string; source: boolean };
  project?: Project;
};

const competitionUrl = "https://aichallenge.hochiminhcity.gov.vn/";
const videoRetrieval: Feature = {
  id: "ai-challenge",
  name: "HCMUTE.SHIPCODE",
  category: "AI Challenge TP.HCM 2026",
  description:
    "Hệ thống tìm kiếm và truy xuất video: tìm theo nội dung, hỏi đáp và định vị khoảnh khắc trong video.",
  image: "/projects/ai-challenge-demo.jpg",
  video: "/media/ai-challenge-demo.mp4",
  link: { href: competitionUrl, label: "Thông tin hội thi", source: false },
};
const fromCatalog = (
  id: string,
  framing: Pick<Feature, "tall" | "start"> = {},
): Feature => {
  const project = projects.find((item) => item.id === id)!;
  return {
    ...project,
    ...framing,
    project,
    link: { href: repositoryUrl(project), label: "Mã nguồn", source: true },
  };
};
const features: Feature[] = [
  fromCatalog("sellerpilot", { start: 0.6 }),
  fromCatalog("seamnest"),
  fromCatalog("sentinal"),
  fromCatalog("climate"),
  videoRetrieval,
  fromCatalog("property", { start: 1.8 }),
  fromCatalog("fridge", { tall: 1756 / 1440 }),
];
const last = features.length - 1;

export function ProjectTheatre() {
  const pinned = useSceneMotion();
  const [opened, setOpened] = useState<Feature | null>(null);
  return (
    <>
      {pinned ? (
        <Theatre open={setOpened} />
      ) : (
        <div className="cine-container cine-feature-list">
          {features.map((feature) => (
            <Reveal key={feature.id} className="cine-feature">
              <button
                className="cine-feature-media"
                aria-label={`Xem chi tiết ${feature.name}`}
                onClick={() => setOpened(feature)}
              >
                <img src={feature.image} alt="" loading="lazy" />
              </button>
              <Caption feature={feature} open={setOpened} />
            </Reveal>
          ))}
        </div>
      )}
      <Dialog
        open={opened !== null}
        onOpenChange={(open) => !open && setOpened(null)}
      >
        {opened?.project && <ProjectDialog project={opened.project} />}
        {opened && !opened.project && (
          <DialogContent className="project-dialog">
            <DialogHeader>
              <span className="eyebrow">{opened.category}</span>
              <DialogTitle>{opened.name}</DialogTitle>
              <DialogDescription>{opened.description}</DialogDescription>
            </DialogHeader>
            <Film
              eager
              src={opened.video}
              poster={opened.image}
              title={opened.name}
            />
            <a
              className="text-link"
              href={opened.link.href}
              target="_blank"
              rel="noreferrer"
            >
              {opened.link.label} <ArrowUpRight size={15} />
            </a>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}

function Theatre({ open }: { open: (feature: Feature) => void }) {
  const track = useRef<HTMLDivElement>(null);
  const inView = useInView(track);
  const scroll = useSmoothScroll();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const position = useTransform(scrollYProgress, (value) =>
    dwell(value * last),
  );
  useMotionValueEvent(position, "change", (value) =>
    setActive(Math.round(value)),
  );
  // The screen tilts up and switches on as the room comes into view.
  const { scrollYProgress: arriving } = useScroll({
    target: track,
    offset: ["start end", "start start"],
  });
  const rotateX = useScrub(arriving, [0.2, 1], [32, 0]);
  const scale = useScrub(arriving, [0.2, 1], [0.74, 1]);
  const dark = useScrub(arriving, [0.45, 1], [1, 0]);
  function select(index: number) {
    const element = track.current;
    if (!element) return;
    const next = clamp(index, 0, last);
    const top = element.getBoundingClientRect().top + window.scrollY;
    const distance = element.offsetHeight - window.innerHeight;
    const target = top + (distance * next) / last;
    if (scroll?.current) scroll.current.scrollTo(target, { duration: 1.2 });
    else window.scrollTo({ top: target, behavior: "smooth" });
  }
  function onKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    select(active + (event.key === "ArrowRight" ? 1 : -1));
  }
  return (
    <div
      ref={track}
      className="cine-theatre"
      style={{ height: `${last * 82 + 100}svh` }}
    >
      <div
        className="cine-pin cine-theatre-pin"
        role="region"
        aria-roledescription="carousel"
        aria-label="Dự án nổi bật"
        onKeyDown={onKeyDown}
      >
        <div className="cine-ambient" aria-hidden="true">
          <div>
            {features.map((feature, index) => (
              <Ambient
                key={feature.id}
                image={feature.image}
                index={index}
                position={position}
              />
            ))}
          </div>
        </div>
        <motion.div className="cine-screen" style={{ rotateX, scale }}>
          {features.map((feature, index) => (
            <Slide
              key={feature.id}
              feature={feature}
              index={index}
              position={position}
              near={inView && Math.abs(index - active) <= 1}
              active={inView && index === active}
            />
          ))}
          <button
            className="cine-screen-open"
            aria-label={`Xem chi tiết ${features[active].name}`}
            onClick={() => open(features[active])}
          />
          <motion.div className="cine-screen-dark" style={{ opacity: dark }} />
        </motion.div>
        <div className="cine-captions">
          {features.map((feature, index) => (
            <TheatreCaption
              key={feature.id}
              feature={feature}
              index={index}
              position={position}
              active={index === active}
              open={open}
            />
          ))}
        </div>
        <div className="cine-rail" role="group" aria-label="Chọn dự án">
          {features.map((feature, index) => (
            <button
              key={feature.id}
              aria-label={feature.name}
              aria-pressed={index === active}
              onClick={() => select(index)}
            >
              <span />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

type Placed = { index: number; position: MotionValue<number> };

/** Light the screen casts on the room: the poster, blurred small then enlarged. */
function Ambient({ image, index, position }: Placed & { image: string }) {
  const opacity = useTransform(position, (value) =>
    clamp(1 - Math.abs(index - value)),
  );
  return <motion.img src={image} alt="" loading="lazy" style={{ opacity }} />;
}

function Slide({
  feature,
  index,
  position,
  near,
  active,
}: Placed & { feature: Feature; near: boolean; active: boolean }) {
  // Negative while it waits on the right, 0 in front of the viewer, positive
  // once it has moved to the left.
  const turn = useTransform(position, (value) => value - index);
  // On phones the neighbours wait just outside the frame.
  const spread = useMediaQuery("(max-width: 800px)") ? 116 : 92;
  const x = useTransform(turn, (value) => `${value * -spread}%`);
  const z = useTransform(turn, (value) => Math.abs(value) * -300);
  const rotateY = useTransform(turn, (value) => clamp(value, -1, 1) * 46);
  const visibility = useTransform(turn, (value) =>
    Math.abs(value) < 1.7 ? "visible" : "hidden",
  );
  const zIndex = useTransform(turn, (value) => 9 - Math.round(Math.abs(value)));
  const shade = useTransform(turn, (value) => clamp(Math.abs(value) * 0.78));
  const drift = useTransform(turn, (value) => `${clamp(value, -1, 1) * 7}%`);
  // Enlarged only while turning, so the whole film shows once it faces you.
  const zoom = useTransform(turn, (value) => 1 + clamp(Math.abs(value)) * 0.16);
  const entered = useTransform(turn, (value) => clamp(value + 1));
  // Tall screenshots pan from top to bottom while they are on screen.
  const travel = feature.tall ? (1 - 9 / 16 / feature.tall) * 100 : 0;
  const pan = useScrub(
    entered,
    [0.35, 1],
    ["0%", `${-travel}%`],
  );
  return (
    <motion.div
      className="cine-slide"
      style={{ x, z, rotateY, visibility, zIndex }}
    >
      <motion.div className="cine-slide-media" style={{ x: drift, scale: zoom }}>
        {feature.video ? (
          <SlideFilm
            src={feature.video}
            poster={feature.image}
            title={feature.name}
            start={feature.start ?? 0}
            near={near}
            playing={active}
          />
        ) : (
          <motion.img
            className={feature.tall ? "is-tall" : undefined}
            style={feature.tall ? { y: pan } : undefined}
            src={feature.image}
            alt={`Giao diện ${feature.name}`}
            loading="lazy"
          />
        )}
      </motion.div>
      <motion.div className="cine-slide-shade" style={{ opacity: shade }} />
    </motion.div>
  );
}

/** Loads when its turn is close and plays only while it is on screen. */
function SlideFilm({
  src,
  poster,
  title,
  start,
  near,
  playing,
}: {
  src: string;
  poster: string;
  title: string;
  start: number;
  near: boolean;
  playing: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (near) setLoaded(true);
  }, [near]);
  useEffect(() => {
    const element = video.current;
    if (!element || !loaded) return;
    element.muted = true;
    if (playing) element.play().catch(() => {});
    else element.pause();
  }, [playing, loaded]);
  return (
    <video
      ref={video}
      src={loaded ? src : undefined}
      poster={poster}
      aria-label={`Video demo ${title}`}
      muted
      loop
      playsInline
      disablePictureInPicture
      preload="auto"
      onLoadedMetadata={(event) => {
        event.currentTarget.currentTime = start;
      }}
    />
  );
}

function TheatreCaption({
  feature,
  index,
  position,
  active,
  open,
}: Placed & {
  feature: Feature;
  active: boolean;
  open: (feature: Feature) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const opacity = useTransform(position, (value) =>
    clamp(1 - Math.abs(index - value) * 2.6),
  );
  const y = useTransform(position, (value) => (index - value) * 70);
  useEffect(() => {
    if (host.current) host.current.inert = !active;
  }, [active]);
  return (
    <motion.div
      ref={host}
      className="cine-caption-slot"
      aria-hidden={!active}
      style={{ opacity, y }}
    >
      <Caption feature={feature} open={open} />
    </motion.div>
  );
}

function Caption({
  feature,
  open,
}: {
  feature: Feature;
  open: (feature: Feature) => void;
}) {
  return (
    <div className="cine-caption">
      <div>
        <span>{feature.category}</span>
        <h3>{feature.name}</h3>
      </div>
      <div>
        <p>{feature.description}</p>
        {feature.result && <strong>{feature.result}</strong>}
        <div className="cine-caption-links">
          <button onClick={() => open(feature)}>
            <Info size={16} /> Chi tiết
          </button>
          <a href={feature.link.href} target="_blank" rel="noreferrer">
            {feature.link.source && <Github size={16} />}
            {feature.link.label} <ArrowUpRight size={15} />
          </a>
        </div>
      </div>
    </div>
  );
}
