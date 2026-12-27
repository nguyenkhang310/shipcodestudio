import {
  Fragment,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { clamp, useMeasure, useSceneMotion, useScrub } from "./scene";

const films = [
  {
    src: "/media/sellerpilot-hero.mp4",
    mobileSrc: "/media/sellerpilot-hero-mobile.mp4",
    poster: "/projects/sellerpilot.jpg",
    name: "SellerPilot",
    type: "Ứng dụng di động · AI",
    duration: 16000,
  },
  {
    src: "/media/climate-hero.mp4",
    mobileSrc: "/media/climate-hero-mobile.mp4",
    poster: "/projects/climate-lab.jpg",
    name: "Climate Lab",
    type: "Trực quan hóa dữ liệu",
    duration: 16000,
  },
  {
    src: "/media/property-outro.mp4",
    mobileSrc: "/media/property-outro-mobile.mp4",
    poster: "/projects/property-demo.jpg",
    name: "Phân tích bất động sản",
    type: "R · Shiny · Dữ liệu TP.HCM",
    duration: 8000,
  },
];

function Reel({ active, playing }: { active: number; playing: boolean }) {
  const reduced = useReducedMotion();
  const compact = useMediaQuery("(max-width: 800px)");
  const video = useRef<HTMLVideoElement>(null);
  const film = films[active];
  const source = compact ? film.mobileSrc : film.src;
  const play = () => {
    if (!video.current) return;
    video.current.muted = true;
    video.current.play().catch(() => {});
  };
  useEffect(() => {
    if (playing) play();
    else video.current?.pause();
  }, [playing]);
  return (
    <div
      className="cine-reel"
      style={{ backgroundImage: `url(${film.poster})` }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.video
          key={source}
          ref={video}
          src={source}
          poster={film.poster}
          aria-label={`Demo ${film.name}`}
          autoPlay={playing}
          muted
          loop
          playsInline
          disablePictureInPicture
          preload="auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.55 }}
          onCanPlay={() => playing && play()}
        />
      </AnimatePresence>
    </div>
  );
}

/** The opening plays once per visit, not every time the home page is opened. */
let opened = false;

/** The black bars of a wide film part, and light runs along the lens. */
function Opening() {
  return (
    <div className="cine-opening" aria-hidden="true">
      <i />
      <i />
      <b />
    </div>
  );
}

function HeroCopy() {
  return (
    <>
      <h1>
        {"Thiết kế & lập trình phần mềm".split(" ").map((word, index) => (
          <Fragment key={index}>
            <span style={{ "--order": index } as CSSProperties}>{word}</span>{" "}
          </Fragment>
        ))}
      </h1>
      <p>Website, ứng dụng di động, AI và IoT.</p>
      <div className="cine-actions">
        <Link className="cine-button" to="/lien-he">
          Liên hệ tư vấn <ArrowUpRight size={18} />
        </Link>
        <Link className="cine-button is-quiet" to="/#du-an">
          Xem dự án <ArrowDown size={17} />
        </Link>
      </div>
    </>
  );
}

/**
 * Opens on a film that fills the screen, then the camera pulls back until the
 * film turns out to be playing on a laptop.
 */
export function HeroScene() {
  const pinned = useSceneMotion();
  const section = useRef<HTMLElement>(null);
  const inView = useInView(section);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [opening] = useState(() => !opened && !reduced);
  useEffect(() => {
    opened = true;
  }, []);
  useEffect(() => {
    if (reduced || !inView) return;
    const timer = window.setTimeout(
      () => setActive((index) => (index + 1) % films.length),
      films[active].duration,
    );
    return () => clearTimeout(timer);
  }, [active, reduced, inView]);

  const reel = <Reel active={active} playing={inView && !reduced} />;
  const caption = (
    <div className="cine-reel-caption">
      <span>
        {films[active].name}
        <small>{films[active].type}</small>
      </span>
      <div className="cine-dots" role="group" aria-label="Chọn video giới thiệu">
        {films.map((film, index) => (
          <button
            key={film.name}
            aria-label={`Xem video ${film.name}`}
            aria-pressed={active === index}
            onClick={() => setActive(index)}
          >
            <span />
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <section
      ref={section}
      className={opening ? "cine-hero is-opening" : "cine-hero"}
      aria-label="Giới thiệu"
    >
      {pinned ? (
        <PulledBack reel={reel} caption={caption} />
      ) : (
        <div className="cine-hero-still">
          {reel}
          <div className="cine-hero-scrim" />
          <div className="cine-hero-copy">
            <HeroCopy />
          </div>
          {caption}
        </div>
      )}
      {opening && <Opening />}
    </section>
  );
}

const secondLine = "Từ ý tưởng đến sản phẩm.".split(" ");

/** Drifts in from its own side, so the line closes up like a film title. */
function GatheringWord({
  children,
  progress,
  side,
}: {
  children: string;
  progress: MotionValue<number>;
  side: number;
}) {
  const late = Math.abs(side) * 0.025;
  const opacity = useScrub(progress, [0.44 + late, 0.66 + late], [0, 1]);
  const x = useScrub(progress, [0.42, 0.78], [`${side * 0.55}em`, "0em"]);
  return (
    <>
      <motion.span style={{ opacity, x }}>{children}</motion.span>{" "}
    </>
  );
}

function PulledBack({
  reel,
  caption,
}: {
  reel: ReactNode;
  caption: ReactNode;
}) {
  const track = useRef<HTMLDivElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  // The stage is always 16:9 and just covers the screen at scale 1, so the
  // whole film ends up inside the laptop without cropping or relayout.
  const endScale = useMotionValue(0.6);
  const endOffset = useMotionValue(40);
  useMeasure(pin, (element) => {
    const { clientWidth: width, clientHeight: height } = element;
    const covered = Math.max(width, (height * 16) / 9);
    const roomForTitle = width > 800 ? 330 : 380;
    const target = Math.min(
      width * (width > 800 ? 0.68 : 0.76),
      ((height - roomForTitle) * 16) / 9,
    );
    endScale.set(target / covered);
    endOffset.set(width > 800 ? 46 : 20);
  });
  const pull = useTransform(scrollYProgress, (value) => {
    const t = clamp((value - 0.04) / 0.68);
    return 1 - Math.pow(1 - t, 2.4);
  });
  const scale = useTransform(
    [pull, endScale],
    ([t, end]: number[]) => 1 + (end - 1) * t,
  );
  const y = useTransform([pull, endOffset], ([t, end]: number[]) => end * t);
  const copyOpacity = useScrub(scrollYProgress, [0.02, 0.2], [1, 0]);
  const copyY = useScrub(scrollYProgress, [0, 0.24], [0, -120]);
  const scrim = useScrub(scrollYProgress, [0.06, 0.32], [1, 0]);
  // The camera dips while it moves back, then levels out.
  const rotateX = useTransform(pull, (t) => Math.sin(t * Math.PI) * 17);
  const rotateZ = useTransform(pull, (t) => Math.sin(t * Math.PI) * -2.6);
  const beam = useScrub(scrollYProgress, [0.5, 0.74], [0, 1]);
  const flare = useScrub(scrollYProgress, [0.5, 0.66, 0.92], [0, 1, 0.22]);
  const flareWidth = useScrub(scrollYProgress, [0.5, 0.72], [0.15, 1]);
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (copy.current) copy.current.inert = value > 0.17;
  });
  return (
    <div ref={track} className="cine-hero-track">
      <div ref={pin} className="cine-pin">
        <motion.div className="cine-beam" style={{ opacity: beam }} />
        <motion.div className="cine-laptop" style={{ scale, y, rotateX, rotateZ }}>
          {reel}
          <motion.div className="cine-hero-scrim" style={{ opacity: scrim }} />
          <div className="cine-laptop-base" />
          <motion.div
            className="cine-flare"
            style={{ opacity: flare, scaleX: flareWidth }}
          />
        </motion.div>
        <p className="cine-hero-second">
          {secondLine.map((word, index) => (
            <GatheringWord
              key={word}
              progress={scrollYProgress}
              side={index - (secondLine.length - 1) / 2}
            >
              {word}
            </GatheringWord>
          ))}
        </p>
        <motion.div
          ref={copy}
          className="cine-hero-copy"
          style={{ opacity: copyOpacity, y: copyY }}
        >
          <HeroCopy />
        </motion.div>
        {caption}
      </div>
    </div>
  );
}
