import { useEffect, useRef, useState, type RefObject } from "react";
import {
  transform,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";

/** Shortest viewport that still fits a pinned scene. Below it, content flows normally. */
const PIN_MIN_HEIGHT = 540;

const matches = (query: string) => window.matchMedia(query).matches;

/** True when pinned, scroll-driven scenes may run on this device. */
export function useSceneMotion(minimumWidth = 0) {
  const reduced = useReducedMotion();
  const query = `(min-height: ${PIN_MIN_HEIGHT}px) and (min-width: ${minimumWidth}px)`;
  const [fits, setFits] = useState(() => matches(query));
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setFits(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return !reduced && fits;
}

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

const smooth = (value: number) => value * value * (3 - 2 * value);

/**
 * Turns even scroll progress into steps that rest on each item. `hold` is the
 * share of every step spent still, so a project can be read before it leaves.
 */
export function dwell(position: number, hold = 0.45) {
  const index = Math.floor(position);
  const travel = clamp((position - index - hold / 2) / (1 - hold));
  return index + smooth(travel);
}

/**
 * Maps scroll progress onto a range. Passing arrays to `useTransform` hands
 * opacity to a native scroll animation, which fades back to the element's own
 * opacity outside the given range; computing the value avoids that.
 */
export function useScrub<T extends string | number>(
  progress: MotionValue<number>,
  input: number[],
  output: T[],
): MotionValue<T> {
  return useTransform(progress, transform(input, output));
}

/** Calls `measure` once mounted and again whenever the element is resized. */
export function useMeasure<T extends HTMLElement>(
  ref: RefObject<T>,
  measure: (element: T) => void,
) {
  const latest = useRef(measure);
  latest.current = measure;
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const run = () => latest.current(element);
    run();
    const observer = new ResizeObserver(run);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
}
