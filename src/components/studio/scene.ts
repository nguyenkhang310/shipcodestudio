import { useEffect, useState } from "react";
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
