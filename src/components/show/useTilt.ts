import { useEffect, type RefObject } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * Turns an element towards the mouse by setting --rx and --ry on it.
 * `reach` is the largest angle in degrees.
 */
export function useTilt(ref: RefObject<HTMLElement>, reach = 14) {
  const reduced = useReducedMotion();
  useEffect(() => {
    const element = ref.current;
    if (!element || reduced || !matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    let visible = false;
    const now = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    const step = () => {
      now.x += (goal.x - now.x) * 0.1;
      now.y += (goal.y - now.y) * 0.1;
      element.style.setProperty("--ry", `${(now.x * reach).toFixed(2)}deg`);
      element.style.setProperty("--rx", `${(-now.y * reach * 0.6).toFixed(2)}deg`);
      const moving = Math.abs(goal.x - now.x) + Math.abs(goal.y - now.y) > 0.002;
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const move = (event: PointerEvent) => {
      if (!visible) return;
      const box = element.getBoundingClientRect();
      const clamp = (value: number) => Math.max(-1, Math.min(1, value));
      goal.x = clamp((event.clientX - box.left - box.width / 2) / (innerWidth / 2));
      goal.y = clamp((event.clientY - box.top - box.height / 2) / (innerHeight / 2));
      if (!frame) frame = requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(element);
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(frame);
    };
  }, [ref, reach, reduced]);
}
