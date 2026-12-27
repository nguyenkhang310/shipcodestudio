import { useEffect, useRef } from "react";
import type { MotionValue } from "framer-motion";
import { createDust, type Shape } from "./dust";

type DustFieldProps = {
  position: MotionValue<number>;
  /** Builds the shapes for the current size of `frame`. */
  shapes: (count: number, frame: HTMLElement) => Shape[];
  strength?: (position: number) => number;
  /** Middle of the shapes, as an offset from the middle of the frame. */
  center?: (frame: HTMLElement) => [number, number];
  /** How far shapes turn on their own and with the pointer. Keep 0 for text. */
  sway?: number;
  swirl?: number;
  burst?: number;
};

/** Runs `task` in a quiet moment after loading; returns a way to cancel it. */
function whenIdle(task: () => void) {
  let idle = 0;
  // Leaves the opening titles undisturbed. Safari has no idle callback.
  const timer = window.setTimeout(() => {
    if ("requestIdleCallback" in window)
      idle = window.requestIdleCallback(task, { timeout: 4000 });
    else task();
  }, 2600);
  return () => {
    clearTimeout(timer);
    if (idle) window.cancelIdleCallback(idle);
  };
}

/** Fills its positioned parent with dust that follows `position`. */
export function DustField(props: DustFieldProps) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => {
    const frame = host.current;
    if (!frame) return;
    const canvas = frame.appendChild(document.createElement("canvas"));
    const touch = window.matchMedia("(pointer: coarse)").matches;
    const count = touch ? 9000 : 20000;
    const pointer = { x: 0, y: 0 };
    const eased = { x: 0, y: 0 };
    let dust: ReturnType<typeof createDust> = null;
    let started = false;
    let request = 0;
    let visible = false;
    let center: [number, number] = [0, 0];
    let size = "";

    const layout = () => {
      if (!dust) return;
      const { clientWidth: width, clientHeight: height } = frame;
      // Phones resize the page while their address bar moves; keep the shapes.
      if (!width || size === `${width}x${height}`) return;
      size = `${width}x${height}`;
      dust.resize(width, height, Math.min(window.devicePixelRatio, 1.75));
      dust.setShapes(latest.current.shapes(count, frame));
      center = latest.current.center?.(frame) ?? [0, 0];
      // The first drawing is the slow one; have it done before it is needed.
      draw(performance.now());
    };
    const draw = (now: number) => {
      const { position, strength, sway = 0, swirl = 90, burst = 0 } =
        latest.current;
      const time = now / 1000;
      const at = position.get();
      eased.x += (pointer.x - eased.x) * 0.05;
      eased.y += (pointer.y - eased.y) * 0.05;
      dust?.draw({
        position: at,
        strength: strength?.(at) ?? 1,
        turn: [
          sway * (Math.sin(time * 0.32) * 0.5 + eased.x * 0.6),
          sway * eased.y * -0.35,
        ],
        center,
        swirl,
        burst,
        time,
      });
    };
    const paint = (now: number) => {
      draw(now);
      request = visible ? requestAnimationFrame(paint) : 0;
    };
    // Prepared while the page is idle, or a screen ahead for fast scrolling.
    const prepare = () => {
      if (started) return;
      started = true;
      dust = createDust(canvas, count);
      document.fonts.ready.then(layout);
    };
    const waiting = whenIdle(prepare);
    const ahead = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && prepare(),
      { rootMargin: "120% 0px" },
    );
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !request) request = requestAnimationFrame(paint);
    });
    const move = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    const resized = new ResizeObserver(layout);
    ahead.observe(frame);
    onScreen.observe(frame);
    resized.observe(frame);
    if (!touch) window.addEventListener("pointermove", move, { passive: true });
    return () => {
      waiting();
      ahead.disconnect();
      onScreen.disconnect();
      resized.disconnect();
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(request);
      dust?.dispose();
      canvas.remove();
    };
  }, []);
  return <div ref={host} className="cine-dust" aria-hidden="true" />;
}
