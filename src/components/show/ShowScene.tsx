import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useMotionValueEvent, useScroll } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useSceneMotion } from "@/components/studio/scene";
import { useSmoothScroll } from "@/components/studio/SmoothScroll";
import { showcase, type ShowcaseItem } from "@/lib/showcase";
import { steps } from "@/lib/studio";
import { Lines } from "./Lines";
import { LogoLayers } from "./LogoLayers";
import type { Room, Stage } from "./stage";
import { beatAt, LENGTH, productAt, VOYAGE_END, type Beat } from "./timeline";

const hasWebGL = () => {
  try {
    return Boolean(document.createElement("canvas").getContext("webgl2"));
  } catch {
    return false;
  }
};

/** Free height above the texts, for screens where they sit below the picture. */
function measure(pin: HTMLElement): Room {
  const height = pin.clientHeight || 1;
  const above = (selector: string) =>
    Math.min(
      ...[...pin.querySelectorAll<HTMLElement>(selector)].map(
        (section) => section.offsetTop / height,
      ),
    );
  const header = document.querySelector<HTMLElement>(".site-header");
  return {
    top: (header?.offsetHeight ?? 68) / height,
    hero: above(".show-hero"),
    product: above(".show-product"),
  };
}

const place = (beat: Beat) => ("index" in beat ? beat.index : 0);

const LABELS = ["YÊU CẦU", "THIẾT KẾ", "LẬP TRÌNH", "BÀN GIAO"];

function HeroCopy() {
  return (
    <>
      <h1>
        <Lines lines={["Thiết kế & lập trình", "phần mềm"]} />
      </h1>
      <div className="show-hero-side">
        <p>Website, ứng dụng di động, AI và IoT.</p>
        <div className="cta-row">
          <Link className="cta" to="/lien-he">
            Liên hệ tư vấn <ArrowUpRight size={19} />
          </Link>
          <Link className="cta is-line" to="/#du-an">
            Xem dự án <ArrowDown size={18} />
          </Link>
        </div>
      </div>
    </>
  );
}

function ProductCopy({ item, index }: { item: ShowcaseItem; index: number }) {
  return (
    <>
      <h2>
        <Lines lines={item.title} />
      </h2>
      <p className="show-text">{item.text}</p>
      <dl className="show-figures">
        {item.figures.map((figure) => (
          <div key={figure.label}>
            <dt>{figure.label}</dt>
            <dd>{figure.value}</dd>
          </div>
        ))}
      </dl>
      <div className="cta-row">
        <a className="cta" href={item.deck} target="_blank" rel="noreferrer">
          Xem slide {item.name} <ArrowUpRight size={19} />
        </a>
        {item.source && (
          <a
            className="cta is-line"
            href={item.source}
            target="_blank"
            rel="noreferrer"
            aria-label={`Mã nguồn ${item.name}`}
          >
            Mã nguồn
          </a>
        )}
      </div>
      <p className="show-note" data-index={index}>
        {item.note}
      </p>
    </>
  );
}

/**
 * The opening of the home page: one 3D stage pinned behind the logo, the four
 * working steps and the four products.
 */
export function ShowScene() {
  const motion = useSceneMotion();
  const [supported, setSupported] = useState(hasWebGL);
  return motion && supported ? (
    <LiveShow onFail={() => setSupported(false)} />
  ) : (
    <StillShow />
  );
}

function LiveShow({ onFail }: { onFail: () => void }) {
  const track = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null);
  const fail = useRef(onFail);
  fail.current = onFail;
  const scroll = useSmoothScroll();
  const [ready, setReady] = useState(false);
  const [waited, setWaited] = useState(false);
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  const [beat, setBeat] = useState<Beat>({ kind: "hero" });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    const position = progress * LENGTH;
    stage.current?.setPosition(position);
    const next = beatAt(position);
    setBeat((current) =>
      current.kind === next.kind && place(current) === place(next)
        ? current
        : next,
    );
  });

  useEffect(() => {
    let cancelled = false;
    let stillShown = false;
    // Show the drawn logo if the 3D one takes long to arrive.
    const timer = setTimeout(() => {
      stillShown = true;
      setWaited(true);
    }, 1600);
    const pin = canvas.current!.parentElement!;
    const cleanup: (() => void)[] = [];
    import("./stage")
      .then(({ createStage }) => {
        if (cancelled || !canvas.current) return null;
        return createStage({
          canvas: canvas.current,
          labels: LABELS,
          room: measure(pin),
          intro: !stillShown && scrollYProgress.get() * LENGTH < 0.3,
          onReady: () => {
            clearTimeout(timer);
            if (!cancelled) setReady(true);
          },
          onLost: () => fail.current(),
        });
      })
      .then((created) => {
        if (!created) return;
        if (cancelled) {
          created.dispose();
          return;
        }
        stage.current = created;
        if (import.meta.env.DEV) Object.assign(window, { stage: created });
        created.setPosition(scrollYProgress.get() * LENGTH);
        const seen = new IntersectionObserver(([entry]) =>
          created.setRunning(entry.isIntersecting && !document.hidden),
        );
        seen.observe(pin);
        const size = new ResizeObserver(() => created.resize(measure(pin)));
        size.observe(pin);
        // Texts change height when their fonts arrive or the screen narrows.
        pin
          .querySelectorAll(".show-hero, .show-product")
          .forEach((section) => size.observe(section));
        const hide = () => {
          const box = pin.getBoundingClientRect();
          created.setRunning(
            !document.hidden && box.bottom > 0 && box.top < innerHeight,
          );
        };
        const move = (event: PointerEvent) => {
          if (event.pointerType === "mouse")
            created.setPointer(
              (event.clientX / innerWidth) * 2 - 1,
              (event.clientY / innerHeight) * 2 - 1,
            );
        };
        document.addEventListener("visibilitychange", hide);
        window.addEventListener("pointermove", move, { passive: true });
        cleanup.push(() => {
          seen.disconnect();
          size.disconnect();
          document.removeEventListener("visibilitychange", hide);
          window.removeEventListener("pointermove", move);
          created.dispose();
          stage.current = null;
        });
      })
      .catch((error) => {
        console.error("3D stage failed to start", error);
        if (!cancelled) fail.current();
      });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      cleanup.forEach((run) => run());
    };
  }, [scrollYProgress]);

  function jump(index: number) {
    const element = track.current!;
    const room = element.offsetHeight - innerHeight;
    const top =
      element.getBoundingClientRect().top +
      scrollY +
      (productAt(index) / LENGTH) * room;
    if (scroll?.current) scroll.current.scrollTo(top, { duration: 1.4 });
    else window.scrollTo({ top, behavior: "smooth" });
  }

  const on = (kind: Beat["kind"], index = 0) =>
    beat.kind === kind && place(beat) === index ? "is-on" : "";
  const product = beat.kind === "product" ? beat.index : -1;

  return (
    <div
      ref={track}
      className="show"
      style={{ "--length": LENGTH + 1 } as CSSProperties}
    >
      <div className="show-pin" data-beat={beat.kind} data-product={product}>
        <canvas ref={canvas} aria-hidden="true" className={ready ? "is-ready" : ""} />
        {!ready && waited && <LogoLayers className="show-logo" />}

        <section
          className={`show-hero ${on("hero")}`}
          aria-label="Giới thiệu ShipCODE"
        >
          <HeroCopy />
        </section>

        <section
          className={`show-voyage ${beat.kind === "step" ? "is-on" : ""}`}
          aria-label="Cách ShipCODE làm việc"
        >
          <div>
            <h2>Bốn bước làm việc</h2>
            <ol>
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className={`${on("step", index)} ${
                    beat.kind === "step" && beat.index > index ? "is-done" : ""
                  }`}
                >
                  <b>{index + 1}</b>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                    <strong>Bạn nhận: {step.output}</strong>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {showcase.map((item, index) => (
          <section
            key={item.id}
            className={`show-product is-${item.id} ${on("product", index)}`}
            aria-label={item.name}
          >
            <ProductCopy item={item} index={index} />
          </section>
        ))}

        <nav
          className={`show-rail ${product < 0 ? "" : "is-on"}`}
          aria-label="Chọn sản phẩm"
        >
          {showcase.map((item, index) => (
            <button
              key={item.id}
              aria-pressed={product === index}
              onClick={() => jump(index)}
            >
              <i />
              {item.name}
            </button>
          ))}
        </nav>
      </div>
      <div
        id="du-an"
        className="show-anchor"
        style={{ "--at": VOYAGE_END + 0.5 } as CSSProperties}
      />
    </div>
  );
}

/** The same content without scroll-driven 3D. */
function StillShow() {
  return (
    <div className="show-still">
      <section className="show-hero is-on" aria-label="Giới thiệu ShipCODE">
        <LogoLayers className="show-logo" />
        <HeroCopy />
      </section>
      <section className="show-voyage is-on" aria-label="Cách ShipCODE làm việc">
        <div>
          <h2>Bốn bước làm việc</h2>
          <ol>
            {steps.map((step, index) => (
              <li key={step.title} className="is-on">
                <b>{index + 1}</b>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <strong>Bạn nhận: {step.output}</strong>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
      <div id="du-an">
        {showcase.map((item, index) => (
          <section
            key={item.id}
            className={`show-product is-${item.id} is-on`}
            aria-label={item.name}
          >
            <div>
              <ProductCopy item={item} index={index} />
            </div>
            <img src={item.still} alt={`Giao diện ${item.name}`} loading="lazy" />
          </section>
        ))}
      </div>
    </div>
  );
}
